"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

type Role = "user" | "assistant";
type Status = "chatting" | "ready" | "generated" | string;

type ConversationItem = {
  id: string;
  title: string;
  status: Status;
  updatedAt: string;
  prdId: string | null;
};

type Message = {
  id: string;
  role: Role;
  content: string;
};

type LoadedConversation = {
  id: string;
  title: string;
  status: Status;
  prdId: string | null;
  messages: Message[];
};

const STEP_LABEL: Record<string, string> = {
  init: "Menyiapkan engine PRD...",
  inti: "Menyusun inti produk...",
  spesifikasi: "Merancang spesifikasi teknis...",
  database: "Membangun ERD, tabel & SQL...",
  planning: "Menyusun rencana akhir...",
  save: "Menyimpan PRD...",
};

const STATUS_COPY: Record<string, string> = {
  chatting: "Chat",
  ready: "Siap",
  generated: "PRD jadi",
};

export function ChatApp({
  userName,
  initialConversations,
}: {
  userName: string;
  initialConversations: ConversationItem[];
}) {
  const router = useRouter();
  const [conversations, setConversations] = useState(initialConversations);
  const [activeId, setActiveId] = useState(initialConversations[0]?.id ?? "");
  const [loaded, setLoaded] = useState<LoadedConversation | null>(null);
  const [message, setMessage] = useState("");
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [sending, setSending] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState("");
  const [doneSteps, setDoneSteps] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const activeItem = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [activeId, conversations]
  );

  useEffect(() => {
    if (!activeId) {
      return;
    }
    let cancelled = false;
    async function loadConversation() {
      setError(null);
      setLoadingConversation(true);
      try {
        const res = await fetch(`/api/conversations/${activeId}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal membuka percakapan");
        if (!cancelled) setLoaded(data);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Gagal membuka percakapan");
      } finally {
        if (!cancelled) setLoadingConversation(false);
      }
    }
    loadConversation();
    return () => {
      cancelled = true;
    };
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [loaded?.messages.length, sending, generating, progress]);

  async function refreshConversations(nextActiveId?: string) {
    const res = await fetch("/api/conversations");
    const data = await res.json();
    if (res.ok) {
      setConversations(data.conversations);
      if (nextActiveId) setActiveId(nextActiveId);
    }
  }

  async function createConversation() {
    setError(null);
    try {
      const res = await fetch("/api/conversations", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal membuat PRD baru");
      await refreshConversations(data.id);
      setLoaded({
        id: data.id,
        title: "PRD Baru",
        status: "chatting",
        prdId: null,
        messages: data.messages.map((m: { id: string; role: Role; content: string }) => ({
          id: m.id,
          role: m.role,
          content: m.content,
        })),
      });
      setSidebarOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal membuat PRD baru");
    }
  }

  async function deleteConversation(id: string) {
    if (!confirm("Hapus percakapan ini?")) return;
    const res = await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    if (!res.ok) return;
    const remaining = conversations.filter((c) => c.id !== id);
    setConversations(remaining);
    if (activeId === id) {
      setActiveId(remaining[0]?.id ?? "");
      setLoaded(null);
    }
  }

  async function sendMessage() {
    const text = message.trim();
    if (!text || !activeId || sending) return;
    setMessage("");
    setError(null);
    setSending(true);

    const tempUser: Message = { id: `tmp-u-${Date.now()}`, role: "user", content: text };
    setLoaded((prev) =>
      prev ? { ...prev, messages: [...prev.messages, tempUser], status: "chatting" } : prev
    );

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: activeId, message: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI lagi ngambek, coba ulang ya.");

      const assistantMsg: Message = {
        id: `tmp-a-${Date.now()}`,
        role: "assistant",
        content: data.reply,
      };
      setLoaded((prev) =>
        prev
          ? {
              ...prev,
              status: data.ready ? "ready" : "chatting",
              messages: [...prev.messages, assistantMsg],
            }
          : prev
      );
      await refreshConversations(activeId);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengirim pesan");
      setLoaded((prev) =>
        prev ? { ...prev, messages: prev.messages.filter((m) => m.id !== tempUser.id) } : prev
      );
      setMessage(text);
    } finally {
      setSending(false);
    }
  }

  async function generatePrd() {
    if (!activeId || generating) return;
    setError(null);
    setGenerating(true);
    setProgress("Menyiapkan PRD...");
    setDoneSteps(new Set());
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: activeId }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal generate PRD");
        if (data.id) router.push(`/prd/${data.id}`);
        return;
      }

      if (!res.ok || !res.body) throw new Error("Gagal membuka stream generate PRD");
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
            if (line.startsWith("data:")) dataStr += line.slice(5).trim();
          }
          if (!dataStr) continue;
          const payload = JSON.parse(dataStr) as Record<string, unknown>;
          if (event === "progress") {
            const step = String(payload.step || "");
            if (payload.status === "done") setDoneSteps((prev) => new Set(prev).add(step));
            else setProgress(STEP_LABEL[step] || String(payload.status || "Memproses..."));
          }
          if (event === "done") {
            redirected = true;
            await refreshConversations(activeId);
            router.push(`/prd/${payload.id}`);
          }
          if (event === "error") throw new Error(String(payload.error || "Gagal generate PRD"));
        }
      }
      if (!redirected) throw new Error("Koneksi putus sebelum PRD selesai.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal generate PRD");
      setGenerating(false);
    }
  }

  const readyToGenerate = loaded?.status === "ready";
  const generatedPrdId = loaded?.prdId || activeItem?.prdId;

  return (
    <div className="chat-shell">
      <aside className={`chat-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="chat-brand">
          <Link href="/" className="chat-logo" aria-label="Taka PRD Home">
            <Logo size={34} withText />
          </Link>
          <ThemeToggle />
        </div>

        <button className="new-chat-btn" onClick={createConversation} type="button">
          <span>＋</span> PRD Baru
        </button>

        <div className="history-list" aria-label="Riwayat percakapan">
          {conversations.length === 0 ? (
            <div className="empty-history">
              Belum ada history. Mulai satu ide dulu, nanti aku simpan rapi di sini ✨
            </div>
          ) : (
            conversations.map((c) => (
              <button
                key={c.id}
                className={`history-item ${c.id === activeId ? "active" : ""}`}
                onClick={() => {
                  setActiveId(c.id);
                  setSidebarOpen(false);
                }}
                type="button"
              >
                <span className="history-title">{c.title || "PRD Baru"}</span>
                <span className="history-meta">
                  {STATUS_COPY[c.status] || c.status} · {formatDate(c.updatedAt)}
                </span>
                {c.id === activeId && (
                  <span
                    role="button"
                    tabIndex={0}
                    className="history-delete"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteConversation(c.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.stopPropagation();
                        deleteConversation(c.id);
                      }
                    }}
                    aria-label="Hapus percakapan"
                  >
                    ×
                  </span>
                )}
              </button>
            ))
          )}
        </div>

        <div className="sidebar-footer">
          <div>
            <b>{userName}</b>
            <span>Mode builder PRD</span>
          </div>
          <button onClick={() => signOut()} type="button">Keluar</button>
        </div>
      </aside>

      {sidebarOpen && <button className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-label="Tutup sidebar" />}

      <main className="chat-main">
        <header className="chat-topbar">
          <button className="mobile-menu" onClick={() => setSidebarOpen(true)} type="button">☰</button>
          <div>
            <p>AI PRD Assistant</p>
            <h1>{loaded?.title || activeItem?.title || "PRD Baru"}</h1>
          </div>
          {generatedPrdId ? (
            <Link className="open-prd" href={`/prd/${generatedPrdId}`}>Buka PRD</Link>
          ) : readyToGenerate ? (
            <button className="open-prd" onClick={generatePrd} disabled={generating} type="button">
              Generate PRD
            </button>
          ) : null}
        </header>

        <section className="chat-panel">
          {!activeId ? (
            <div className="welcome-card">
              <span>🍊</span>
              <h2>Mulai PRD baru</h2>
              <p>Klik tombol “PRD Baru”, ceritakan idemu, nanti AI tanya satu per satu sampai siap generate. Rapi, gak borongan kayak formulir pajak 😤</p>
              <button className="btn-primary" onClick={createConversation}>Buat percakapan</button>
            </div>
          ) : loadingConversation ? (
            <div className="welcome-card"><span>⏳</span><h2>Membuka history...</h2></div>
          ) : (
            <>
              <div className="messages">
                {loaded?.messages.map((m) => <Bubble key={m.id} message={m} />)}
                {sending && <TypingBubble />}
                {generating && <GeneratingCard progress={progress} doneSteps={doneSteps} />}
                <div ref={bottomRef} />
              </div>

              {error && <div className="chat-error">⚠️ {error}</div>}

              {generatedPrdId ? (
                <div className="ready-strip generated">
                  PRD sudah jadi. Mau lanjut lihat dokumennya?
                  <Link href={`/prd/${generatedPrdId}`}>Buka PRD →</Link>
                </div>
              ) : readyToGenerate ? (
                <div className="ready-strip">
                  <span>Info sudah cukup. Aku bisa generate PRD lengkap sekarang.</span>
                  <button onClick={generatePrd} disabled={generating}>Generate PRD ✨</button>
                </div>
              ) : null}

              <form
                className="composer"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
              >
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Balas pertanyaan AI atau ceritakan idemu..."
                  disabled={sending || generating || !!generatedPrdId}
                  rows={1}
                />
                <button disabled={!message.trim() || sending || generating || !!generatedPrdId} type="submit">
                  {sending ? "..." : "Kirim"}
                </button>
              </form>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

function Bubble({ message }: { message: Message }) {
  const isUser = message.role === "user";
  return (
    <div className={`bubble-row ${isUser ? "user" : "assistant"}`}>
      {!isUser && <div className="avatar">AI</div>}
      <div className="bubble">{message.content}</div>
    </div>
  );
}

function TypingBubble() {
  return (
    <div className="bubble-row assistant">
      <div className="avatar">AI</div>
      <div className="bubble typing"><span /> <span /> <span /></div>
    </div>
  );
}

function GeneratingCard({ progress, doneSteps }: { progress: string; doneSteps: Set<string> }) {
  const steps = [
    ["inti", "Inti produk"],
    ["spesifikasi", "Spesifikasi teknis"],
    ["database", "Database & SQL"],
    ["planning", "Rencana akhir"],
  ];
  return (
    <div className="generate-card">
      <b>{progress || "Menyusun PRD..."}</b>
      <p>Lagi generate beberapa bagian paralel. Kalau satu tahap lebih lama, sistem tetap jalan.</p>
      <div className="generate-steps">
        {steps.map(([key, label]) => (
          <span key={key} className={doneSteps.has(key) ? "done" : ""}>{doneSteps.has(key) ? "✓" : "•"} {label}</span>
        ))}
      </div>
    </div>
  );
}

function formatDate(value: string) {
  try {
    return new Date(value).toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
  } catch {
    return "baru";
  }
}
