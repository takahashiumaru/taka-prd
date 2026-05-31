import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { chat } from "@/lib/ai";
import { prisma } from "@/lib/prisma";
import { buildChatMessages, detectReady } from "@/lib/chat";

export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  let body: { conversationId?: string; message?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Request tidak valid" }, { status: 400 });
  }

  const conversationId = String(body.conversationId || "");
  const message = String(body.message || "").trim();
  if (!conversationId || !message) {
    return NextResponse.json({ error: "Pesan kosong" }, { status: 400 });
  }

  // pastikan conversation milik user
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!conversation) {
    return NextResponse.json({ error: "Conversation tidak ditemukan" }, { status: 404 });
  }

  // simpan pesan user
  await prisma.message.create({
    data: { conversationId, role: "user", content: message },
  });

  // judul conversation dari pesan user pertama
  const userMsgCount = conversation.messages.filter((m) => m.role === "user").length;
  if (userMsgCount === 0) {
    const title = message.length > 48 ? message.slice(0, 48) + "…" : message;
    await prisma.conversation.update({ where: { id: conversationId }, data: { title } });
  }

  // rakit riwayat + pesan baru, panggil AI
  const history = [
    ...conversation.messages.map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content: message },
  ];

  try {
    const raw = await chat(buildChatMessages(history), {
      temperature: 0.7,
      maxTokens: 1200,
      timeoutMs: 120000,
      reasoningEffort: "minimal",
    });

    const { ready, clean } = detectReady(raw);
    const reply = clean || "Oke, lanjut ya. Ada detail lain yang mau kamu tambahkan?";

    await prisma.message.create({
      data: { conversationId, role: "assistant", content: reply },
    });

    await prisma.conversation.update({
      where: { id: conversationId },
      data: { status: ready ? "ready" : "chatting" },
    });

    return NextResponse.json({ reply, ready });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Gagal memproses pesan";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
