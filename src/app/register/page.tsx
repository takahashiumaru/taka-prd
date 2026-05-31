"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo } from "@/components/Logo";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mendaftar.");
        setLoading(false);
        return;
      }
      // auto sign-in setelah daftar
      const login = await signIn("credentials", { email, password, redirect: false });
      if (login?.error) {
        router.push("/login?registered=1");
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError("Gagal mendaftar. Coba lagi.");
      setLoading(false);
    }
  }

  return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", position: "relative", overflow: "hidden" }}>
      <div className="blob" style={{ width: 300, height: 300, background: "#ffb347", bottom: -90, left: -60 }} />

      <div style={{ padding: 20, display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative", zIndex: 1 }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 9, fontWeight: 800, fontSize: 18 }}>
          <Logo size={28} /> Taka<span className="gradient-text">PRD</span>
        </Link>
        <ThemeToggle />
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, position: "relative", zIndex: 1 }}>
        <div className="card fade-up" style={{ padding: 36, maxWidth: 420, width: "100%" }}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <div className="floaty" style={{ display: "inline-block", marginBottom: 16, lineHeight: 0 }}>
              <Logo size={52} />
            </div>
            <h1 style={{ fontSize: 25, fontWeight: 800, margin: "0 0 6px" }}>Daftar gratis</h1>
            <p style={{ color: "var(--text-muted)", margin: 0, fontSize: 15 }}>
              Mulai bikin PRD lengkap dalam hitungan detik.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Nama</label>
              <input
                className="input"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama kamu"
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Email</label>
              <input
                className="input"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kamu@email.com"
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Password</label>
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
              />
            </div>

            {error && <p style={{ color: "#e8551f", fontSize: 14, margin: 0 }}>⚠️ {error}</p>}

            <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", padding: 14, marginTop: 4 }}>
              {loading ? "Membuat akun..." : "Daftar"}
            </button>
          </form>

          <p style={{ textAlign: "center", color: "var(--text-muted)", fontSize: 14, margin: "20px 0 0" }}>
            Sudah punya akun?{" "}
            <Link href="/login" style={{ color: "var(--primary-deep)", fontWeight: 700 }}>
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
