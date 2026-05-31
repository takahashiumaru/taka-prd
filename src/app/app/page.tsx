import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ChatApp } from "./ChatApp";

export default async function AppPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const conversations = await prisma.conversation.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    take: 100,
    select: {
      id: true,
      title: true,
      status: true,
      updatedAt: true,
      prd: { select: { id: true } },
    },
  });

  return (
    <ChatApp
      userName={session.user.name ?? "Pengguna"}
      initialConversations={conversations.map((c) => ({
        id: c.id,
        title: c.title,
        status: c.status,
        updatedAt: c.updatedAt.toISOString(),
        prdId: c.prd?.id ?? null,
      }))}
    />
  );
}
