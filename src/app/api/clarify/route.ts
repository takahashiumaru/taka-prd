import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { chat } from "@/lib/ai";
import { buildClarifyPrompt, extractJson } from "@/lib/prd";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { idea } = await req.json();
  if (!idea || typeof idea !== "string" || idea.trim().length < 5) {
    return NextResponse.json({ error: "Ide project terlalu pendek" }, { status: 400 });
  }

  try {
    const { system, user } = buildClarifyPrompt(idea.trim());
    const raw = await chat(
      [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      { temperature: 0.5, maxTokens: 1000 }
    );
    const parsed = extractJson(raw) as { questions?: string[] };
    return NextResponse.json({ questions: parsed.questions ?? [] });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Gagal membuat pertanyaan";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
