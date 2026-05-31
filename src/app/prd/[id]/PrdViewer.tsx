"use client";

import { useState } from "react";
import Link from "next/link";
import { Mermaid } from "@/components/Mermaid";
import type { PrdResult } from "@/lib/prd";

const TABS = [
  "Ringkasan",
  "Flow",
  "ERD",
  "Tabel",
  "SQL",
  "API",
  "Workflow",
] as const;
type Tab = (typeof TABS)[number];

export function PrdViewer({
  result,
  fullMarkdown,
}: {
  result: PrdResult;
  fullMarkdown: string;
}) {
  const [tab, setTab] = useState<Tab>("Ringkasan");
  const [copied, setCopied] = useState(false);

  function copyMd() {
    navigator.clipboard.writeText(fullMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function download(kind: "md" | "txt" | "html") {
    let content = fullMarkdown;
    let mime = "text/markdown";
    let ext = "md";
    if (kind === "txt") {
      content = fullMarkdown.replace(/[#*`>|-]/g, "");
      mime = "text/plain";
      ext = "txt";
    } else if (kind === "html") {
      content = `<!doctype html><meta charset="utf-8"><title>${result.title}</title><pre>${fullMarkdown
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")}</pre>`;
      mime = "text/html";
      ext = "html";
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.title.replace(/[^\w]+/g, "-").toLowerCase()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <Link href="/app" style={{ color: "var(--text-muted)", fontSize: 14 }}>
        ← Kembali
      </Link>
      <h1 style={{ fontSize: 30, fontWeight: 800, margin: "10px 0 16px" }}>
        {result.title}
      </h1>

      {/* export bar */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 22 }}>
        <button className="btn-primary" style={{ padding: "9px 16px" }} onClick={copyMd}>
          {copied ? "✓ Tersalin" : "Copy Markdown"}
        </button>
        <button className="btn-ghost" style={{ padding: "9px 16px" }} onClick={() => download("md")}>
          .md
        </button>
        <button className="btn-ghost" style={{ padding: "9px 16px" }} onClick={() => download("txt")}>
          .txt
        </button>
        <button className="btn-ghost" style={{ padding: "9px 16px" }} onClick={() => download("html")}>
          .html
        </button>
      </div>

      {/* tabs */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 20, borderBottom: "1px solid var(--border)", paddingBottom: 10 }}>
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: "8px 14px",
              borderRadius: 10,
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 14,
              background: tab === t ? "var(--grad)" : "var(--surface-2)",
              color: tab === t ? "#fff" : "var(--text)",
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Ringkasan" && (
        <div style={{ display: "grid", gap: 18 }}>
          <Section title="Overview"><p style={{ lineHeight: 1.7 }}>{result.overview}</p></Section>
          <Section title="Goals">
            <ul style={{ lineHeight: 1.8, margin: 0, paddingLeft: 20 }}>
              {result.goals.map((g, i) => <li key={i}>{g}</li>)}
            </ul>
          </Section>
          <Section title="Fitur">
            <div style={{ display: "grid", gap: 10 }}>
              {result.features.map((f, i) => (
                <div key={i} style={{ display: "flex", gap: 10, alignItems: "baseline" }}>
                  <span style={{ fontSize: 11, fontWeight: 800, padding: "2px 8px", borderRadius: 6, background: "var(--surface-2)", color: "var(--primary-deep)" }}>{f.priority}</span>
                  <span><strong>{f.name}</strong> — <span style={{ color: "var(--text-muted)" }}>{f.desc}</span></span>
                </div>
              ))}
            </div>
          </Section>
          <Section title="Tech Stack">
            <ul style={{ lineHeight: 1.8, margin: 0, paddingLeft: 20 }}>
              {result.techStack.map((t, i) => <li key={i}><strong>{t.layer}:</strong> {t.choice} — <span style={{ color: "var(--text-muted)" }}>{t.reason}</span></li>)}
            </ul>
          </Section>
          <Section title="User Stories">
            <ul style={{ lineHeight: 1.8, margin: 0, paddingLeft: 20 }}>
              {result.userStories.map((s, i) => <li key={i}>Sebagai <strong>{s.as}</strong>, ingin <strong>{s.want}</strong>, supaya {s.so}.</li>)}
            </ul>
          </Section>
        </div>
      )}

      {tab === "Flow" && (
        <Section title="User Flow"><Mermaid code={result.flowMermaid} /></Section>
      )}
      {tab === "ERD" && (
        <Section title="Entity Relationship Diagram"><Mermaid code={result.erdMermaid} /></Section>
      )}

      {tab === "Tabel" && (
        <div style={{ display: "grid", gap: 22 }}>
          {result.tables.map((t, i) => (
            <Section key={i} title={t.name}>
              <table>
                <thead><tr><th>Kolom</th><th>Tipe</th><th>Key</th><th>Null</th><th>Catatan</th></tr></thead>
                <tbody>
                  {t.columns.map((c, j) => (
                    <tr key={j}><td>{c.name}</td><td>{c.type}</td><td>{c.key || ""}</td><td>{c.nullable ? "Ya" : "Tidak"}</td><td>{c.note || ""}</td></tr>
                  ))}
                </tbody>
              </table>
            </Section>
          ))}
        </div>
      )}

      {tab === "SQL" && (
        <Section title="SQL DDL (MySQL)"><pre>{result.sqlDdl}</pre></Section>
      )}

      {tab === "API" && (
        <Section title="API Endpoints">
          <div style={{ display: "grid", gap: 10 }}>
            {result.apiEndpoints.map((e, i) => (
              <div key={i} className="card" style={{ padding: 14 }}>
                <code style={{ fontWeight: 700 }}>{e.method} {e.path}</code>
                <p style={{ margin: "6px 0 0", color: "var(--text-muted)", fontSize: 14 }}>{e.desc}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {tab === "Workflow" && (
        <div style={{ display: "grid", gap: 18 }}>
          {result.workflow.map((w, i) => (
            <Section key={i} title={w.phase}>
              <ul style={{ lineHeight: 1.8, margin: 0, paddingLeft: 20 }}>
                {w.tasks.map((t, j) => <li key={j}>{t}</li>)}
              </ul>
            </Section>
          ))}
          {result.risks.length > 0 && (
            <Section title="Risiko & Mitigasi">
              <ul style={{ lineHeight: 1.8, margin: 0, paddingLeft: 20 }}>
                {result.risks.map((r, i) => <li key={i}><strong>{r.risk}</strong> → {r.mitigation}</li>)}
              </ul>
            </Section>
          )}
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card" style={{ padding: 22 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 14px" }}>{title}</h2>
      {children}
    </div>
  );
}
