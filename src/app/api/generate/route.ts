import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { chat } from "@/lib/ai";
import {
  buildCorePrompt,
  buildTechPrompt,
  buildDataPrompt,
  buildPlanPrompt,
  extractJson,
  type PrdResult,
} from "@/lib/prd";
import { prdToMarkdown } from "@/lib/markdown";
import { prisma } from "@/lib/prisma";
import { transcriptForPrd, extractIdea } from "@/lib/chat";

export const maxDuration = 300;

const PLAN_QUOTA: Record<string, number> = {
  free: 3,
  premium: 10,
  premium_plus: 25,
};

function monthStart(): Date {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

// cx/gpt-5.5 adalah model reasoning (bakar 6-9k token "mikir", throughput ~40 tok/s).
// Generate penuh 1 call = ~290s → timeout. Solusi: 4 call paralel + reasoning_effort
// minimal + streaming SSE dengan heartbeat supaya koneksi tidak idle-timeout dan
// progress tampil real-time di UI.
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
  const userId = session.user.id;

  const { idea, clarifyQA, conversationId } = await req.json();

  // Mode percakapan: rakit konteks dari transkrip chat
  let ideaTrim = typeof idea === "string" ? idea.trim() : "";
  let qa = typeof clarifyQA === "string" ? clarifyQA : undefined;
  let convId: string | undefined;

  if (typeof conversationId === "string" && conversationId) {
    const conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, userId },
      include: { messages: { orderBy: { createdAt: "asc" } }, prd: { select: { id: true } } },
    });
    if (!conversation) {
      return new Response(JSON.stringify({ error: "Conversation tidak ditemukan" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (conversation.prd?.id) {
      // sudah pernah di-generate → langsung arahkan ke PRD yang ada
      return new Response(JSON.stringify({ id: conversation.prd.id, existing: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    const history = conversation.messages.map((m) => ({ role: m.role, content: m.content }));
    ideaTrim = extractIdea(history);
    qa = transcriptForPrd(history);
    convId = conversation.id;
  }

  if (!ideaTrim || ideaTrim.length < 5) {
    return new Response(JSON.stringify({ error: "Ide project terlalu pendek" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // quota check (per calendar month)
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const plan = user?.plan ?? "free";
  const quota = PLAN_QUOTA[plan] ?? 3;
  const used = await prisma.prd.count({
    where: { userId, createdAt: { gte: monthStart() }, status: "done" },
  });
  if (used >= quota) {
    return new Response(
      JSON.stringify({
        error: `Kuota plan ${plan} habis (${used}/${quota} bulan ini). Upgrade untuk lanjut.`,
      }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;
      const send = (event: string, data: unknown) => {
        if (closed) return;
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        );
      };

      // heartbeat tiap 5s supaya proxy/browser tidak menutup koneksi idle
      const heartbeat = setInterval(() => {
        if (!closed) controller.enqueue(encoder.encode(`: ping\n\n`));
      }, 5000);

      const callJson = async (
        label: string,
        p: { system: string; user: string },
        maxTokens: number
      ): Promise<Partial<PrdResult>> => {
        send("progress", { step: label, status: "start" });
        const raw = await chat(
          [
            { role: "system", content: p.system },
            { role: "user", content: p.user },
          ],
          { temperature: 0.5, maxTokens, timeoutMs: 240000, reasoningEffort: "minimal" }
        );
        send("progress", { step: label, status: "done" });
        return extractJson(raw) as Partial<PrdResult>;
      };

      try {
        send("progress", { step: "init", status: "Menyiapkan 4 bagian PRD secara paralel..." });

        const [corePart, techPart, dataPart, planPart] = await Promise.all([
          callJson("inti", buildCorePrompt(ideaTrim, qa), 3500),
          callJson("spesifikasi", buildTechPrompt(ideaTrim, qa), 4000),
          callJson("database", buildDataPrompt(ideaTrim, qa), 5000),
          callJson("planning", buildPlanPrompt(ideaTrim, qa), 1600),
        ]);

        const result = {
          ...corePart,
          ...techPart,
          ...dataPart,
          ...planPart,
        } as PrdResult;

        send("progress", { step: "save", status: "Menyimpan PRD..." });
        const fullMarkdown = prdToMarkdown(result);

        const prd = await prisma.prd.create({
          data: {
            userId,
            conversationId: convId,
            title: result.title || ideaTrim.slice(0, 60),
            idea: ideaTrim,
            clarify: qa ? { qa } : undefined,
            overview: result.overview ?? null,
            goals: result.goals ?? undefined,
            userStories: result.userStories ?? undefined,
            features: result.features ?? undefined,
            techStack: result.techStack ?? undefined,
            flowMermaid: result.flowMermaid ?? null,
            erdMermaid: result.erdMermaid ?? null,
            tables: result.tables ?? undefined,
            sqlDdl: result.sqlDdl ?? null,
            apiEndpoints: result.apiEndpoints ?? undefined,
            architecture: result.architecture ?? null,
            workflow: result.workflow ?? undefined,
            roadmap: result.roadmap ?? undefined,
            risks: result.risks ?? undefined,
            fullMarkdown,
            model: process.env.AI_MODEL || "cx/gpt-5.5",
            status: "done",
          },
        });

        if (convId) {
          await prisma.conversation.update({
            where: { id: convId },
            data: { status: "generated" },
          });
        }

        send("done", { id: prd.id });
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Gagal generate PRD";
        send("error", { error: msg });
      } finally {
        clearInterval(heartbeat);
        closed = true;
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
