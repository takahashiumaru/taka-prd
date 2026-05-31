import type { PrdResult } from "@/lib/prd";

/** Assemble a PrdResult into a full Markdown document for export/copy. */
export function prdToMarkdown(p: PrdResult): string {
  const lines: string[] = [];
  const h = (t: string) => lines.push(`\n## ${t}\n`);

  lines.push(`# ${p.title}`);

  h("Overview");
  lines.push(p.overview || "-");

  h("Goals");
  (p.goals || []).forEach((g) => lines.push(`- ${g}`));

  h("User Stories");
  (p.userStories || []).forEach((s) =>
    lines.push(`- Sebagai **${s.as}**, saya ingin **${s.want}**, supaya **${s.so}**.`)
  );

  h("Fitur");
  (p.features || []).forEach((f) =>
    lines.push(`- **[${f.priority}] ${f.name}** — ${f.desc}`)
  );

  h("Tech Stack");
  (p.techStack || []).forEach((t) =>
    lines.push(`- **${t.layer}**: ${t.choice} — ${t.reason}`)
  );

  h("User Flow");
  lines.push("```mermaid");
  lines.push(p.flowMermaid?.trim() || "flowchart TD\n  A[Start] --> B[End]");
  lines.push("```");

  h("ERD (Entity Relationship Diagram)");
  lines.push("```mermaid");
  lines.push(p.erdMermaid?.trim() || "erDiagram");
  lines.push("```");

  h("Skema Tabel Backend");
  (p.tables || []).forEach((t) => {
    lines.push(`\n### ${t.name}\n`);
    lines.push("| Kolom | Tipe | Key | Nullable | Catatan |");
    lines.push("|---|---|---|---|---|");
    t.columns.forEach((c) =>
      lines.push(
        `| ${c.name} | ${c.type} | ${c.key || ""} | ${c.nullable ? "Ya" : "Tidak"} | ${c.note || ""} |`
      )
    );
  });

  h("SQL DDL");
  lines.push("```sql");
  lines.push(p.sqlDdl?.trim() || "-- (kosong)");
  lines.push("```");

  h("API Endpoints");
  (p.apiEndpoints || []).forEach((e) => {
    lines.push(`- \`${e.method} ${e.path}\` — ${e.desc}`);
    if (e.req) lines.push(`  - Request: ${e.req}`);
    if (e.res) lines.push(`  - Response: ${e.res}`);
  });

  h("Arsitektur Sistem");
  lines.push(p.architecture || "-");

  h("Development Workflow (7 Fase)");
  (p.workflow || []).forEach((w) => {
    lines.push(`\n### ${w.phase}`);
    (w.tasks || []).forEach((t) => lines.push(`- ${t}`));
  });

  h("Roadmap");
  (p.roadmap || []).forEach((r) => {
    lines.push(`\n### ${r.milestone}`);
    (r.items || []).forEach((i) => lines.push(`- ${i}`));
  });

  h("Risiko & Mitigasi");
  (p.risks || []).forEach((r) =>
    lines.push(`- **${r.risk}** → ${r.mitigation}`)
  );

  return lines.join("\n");
}
