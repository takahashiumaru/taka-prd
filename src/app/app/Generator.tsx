"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface RecentItem {
  id: string;
  title: string;
  createdAt: string;
}

type Phase = "idle" | "clarifying" | "generating";

const STEP_LABEL: Record<string, string> = {
  init: "Menyiapkan",
  inti: "Menyusun ringkasan & fitur",
  spesifikasi: "Merancang arsitektur & API",
  database: "Membangun ERD, tabel & SQL",
  planning: "Menyusun workflow & roadmap",
  save: "Menyimpan PRD",
};

export function Generator({ recent }: { recent: RecentItem[] }) {
  const router = useRouter();
  const [idea, setIdea] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string>("");
  const [doneSteps, setDoneSteps] = useState<Set<string>>(new Set());

  async function handleClarify() {
    if (idea.trim().length < 5) {
      setError("Tulis ide project minimal beberapa kata.");
      return;
    }
    setError(null);
    setPhase("clarifying");
    try {
      const res = await fetch("/api/clarify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal");
      setQuestions(data.questions || []);
      if (!data.questions || data.questions.length === 0) {
        await handleGenerate();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal membuat pertanyaan");
      setPhase("idle");
    }
  }

  async function handleGenerate() {
    setError(null);
    setProgress("Menyiapkan...");
    setDoneSteps(new Set());
    setPhase("generating");
    const clarifyQA = questions
      .map((q, i) => (answers[i] ? `Q: ${q}\nA: ${answers[i]}` : ""))
      .filter(Boolean)
      .join("\n\n");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea, clarifyQA }),
      });

      if (!res.ok || !res.body) {
        let msg = "Gagal generate PRD";
        try {
          const data = await res.json();
          msg = data.error || msg;
        } catch {}
        throw new Error(msg);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let redirected = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() || "";
        for (const chunk of chunks) {
          const lines = chunk.split("\n");
          let event = "message";
          let dataStr = "";
          for (const line of lines) {
            if (line.startsWith("event:")) event = line.slice(6).trim();
            else if (line.startsWith("data:")) dataStr += line.slice(5).trim();
          }
          if (!dataStr) continue;
          let payload: Record<string, unknown> = {};
          try {
            payload = JSON.parse(dataStr);
          } catch {
            continue;
          }

          if (event === "progress") {
            const step = String(payload.step ?? "");
            if (payload.status === "done") {
              setDoneSteps((prev) => new Set(prev).add(step));
            } else {
              setProgress(
                typeof payload.status === "string" && payload.status.length > 6
                  ? payload.status
                  : STEP_LABEL[step] || "Memproses..."
              );
            }
          } else if (event === "done") {
            redirected = true;
            router.push(`/prd/${payload.id}`);
          } else if (event === "error") {
            throw new Error(String(payload.error || "Gagal generate PRD"));
          }
        }
      }

      if (!redirected) throw new Error("Koneksi terputus sebelum PRD selesai.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal generate PRD");
      setPhase("clarifying");
    }
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 28 }}>
      <div>
        <div className="fade-up" style={{
          display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px",
          borderRadius: 999, background: "var(--surface)", border: "1px solid var(--border)",
          fontSize: 13, fontWeight: 600, marginBottom: 16, color: "var(--primary-deep)",
        }}>
          ✨ Generator PRD
        </div>
        <h1 className="fade-up d1" style={{ fontSize: 32, fontWeight: 850, margin: "0 0 8px", letterSpacing: "-0.02em" }}>
          Bikin <span className="hero-grad-text">PRD</span> baru
        </h1>
        <p className="fade-up d2" style={{ color: "var(--text-muted)", margin: "0 0 24px", fontSize: 16 }}>
          Deskripsikan ide project, AI akan menyiapkan PRD lengkap dengan flow, ERD, dan skema backend.
        </p>

        <div className="card fade-up d3" style={{ padding: 24 }}>
          <label style={{ fontWeight: 600, display: "block", marginBottom: 10 }}>Ide Project</label>
          <textarea
            className="textarea"
            placeholder="Contoh: Aplikasi kasir UMKM dengan manajemen stok, laporan harian, dan multi-cabang..."
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            disabled={phase !== "idle"}
            style={{ minHeight: 140 }}
          />

          {phase === "clarifying" && questions.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 12px" }}>
                Beberapa pertanyaan biar PRD lebih akurat:
              </h3>
              {questions.map((q, i) => (
                <div key={i} style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", marginBottom: 6, fontSize: 14, color: "var(--text-muted)" }}>
                    {q}
                  </label>
                  <input
                    className="input"
                    value={answers[i] || ""}
                    onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value }))}
                    placeholder="Jawaban (opsional)"
                  />
                </div>
              ))}
            </div>
          )}

          {error && (
            <p style={{ color: "#e8551f", marginTop: 14, fontSize: 14 }}>⚠️ {error}</p>
          )}

          <div style={{ display: "flex", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
            {phase === "idle" && (
              <button className="btn-primary" onClick={handleClarify}>
                Lanjut →
              </button>
            )}
            {phase === "clarifying" && (
              <>
                <button className="btn-primary" onClick={handleGenerate}>
                  Generate PRD
                </button>
                <button className="btn-ghost" onClick={() => setPhase("idle")}>
                  Kembali
                </button>
              </>
            )}
            {phase === "generating" && (
              <button className="btn-primary" disabled>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <Spinner /> {progress || "Menyusun PRD..."}
                </span>
              </button>
            )}
          </div>

          {phase === "generating" && (
            <div style={{ marginTop: 18, display: "grid", gap: 8 }}>
              {[
                ["inti", "Ringkasan, goals & fitur"],
                ["spesifikasi", "Arsitektur, tech stack & API"],
                ["database", "ERD, tabel & SQL DDL"],
                ["planning", "Workflow, roadmap & risiko"],
              ].map(([key, label]) => {
                const isDone = doneSteps.has(key);
                return (
                  <div
                    key={key}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      fontSize: 14,
                      color: isDone ? "var(--text)" : "var(--text-muted)",
                    }}
                  >
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 11,
                        background: isDone ? "var(--primary)" : "transparent",
                        border: isDone ? "none" : "2px solid var(--border)",
                        color: "#fff",
                      }}
                    >
                      {isDone ? "✓" : ""}
                    </span>
                    {label}
                  </div>
                );
              })}
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
                Model reasoning butuh waktu — biasanya 1-3 menit. Jangan tutup halaman ya.
              </p>
            </div>
          )}
        </div>
      </div>

      {recent.length > 0 && (
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 14px" }}>Riwayat PRD</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
            {recent.map((r) => (
              <Link key={r.id} href={`/prd/${r.id}`} className="card" style={{ padding: 18, display: "block" }}>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>{r.title}</div>
                <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                  {new Date(r.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <span
      style={{
        width: 16,
        height: 16,
        border: "2px solid rgba(255,255,255,0.4)",
        borderTopColor: "#fff",
        borderRadius: "50%",
        display: "inline-block",
        animation: "spin 0.7s linear infinite",
      }}
    />
  );
}
