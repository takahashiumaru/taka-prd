import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CHAT_GREETING } from "@/lib/chat";

// GET: daftar conversation milik user (untuk sidebar history)
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const conversations = await prisma.conversation.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      status: true,
      updatedAt: true,
      prd: { select: { id: true } },
    },
    take: 100,
  });

  return NextResponse.json({
    conversations: conversations.map((c) => ({
      id: c.id,
      title: c.title,
      status: c.status,
      updatedAt: c.updatedAt,
      prdId: c.prd?.id ?? null,
    })),
  });
}

// POST: bikin conversation baru + pesan pembuka asisten
export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const conversation = await prisma.conversation.create({
    data: {
      userId: session.user.id,
      title: "PRD Baru",
      status: "chatting",
      messages: {
        create: { role: "assistant", content: CHAT_GREETING },
      },
    },
    include: { messages: true },
  });

  return NextResponse.json({ id: conversation.id, messages: conversation.messages });
}
