import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { PrdViewer } from "./PrdViewer";
import type { PrdResult } from "@/lib/prd";

export default async function PrdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const prd = await prisma.prd.findUnique({ where: { id } });
  if (!prd || prd.userId !== session.user.id) notFound();

  const result: PrdResult = {
    title: prd.title,
    overview: prd.overview ?? "",
    goals: (prd.goals as string[]) ?? [],
    userStories: (prd.userStories as PrdResult["userStories"]) ?? [],
    features: (prd.features as PrdResult["features"]) ?? [],
    techStack: (prd.techStack as PrdResult["techStack"]) ?? [],
    flowMermaid: prd.flowMermaid ?? "",
    erdMermaid: prd.erdMermaid ?? "",
    tables: (prd.tables as PrdResult["tables"]) ?? [],
    sqlDdl: prd.sqlDdl ?? "",
    apiEndpoints: (prd.apiEndpoints as PrdResult["apiEndpoints"]) ?? [],
    architecture: prd.architecture ?? "",
    workflow: (prd.workflow as PrdResult["workflow"]) ?? [],
    roadmap: (prd.roadmap as PrdResult["roadmap"]) ?? [],
    risks: (prd.risks as PrdResult["risks"]) ?? [],
  };

  return (
    <>
      <Navbar />
      <main style={{ maxWidth: 980, margin: "0 auto", padding: "28px 20px 90px" }}>
        <PrdViewer result={result} fullMarkdown={prd.fullMarkdown ?? ""} />
      </main>
    </>
  );
}
