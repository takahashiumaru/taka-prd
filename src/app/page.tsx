import { Navbar } from "@/components/Navbar";
import { Logo } from "@/components/Logo";
import Link from "next/link";

const features = [
  { icon: "🤖", title: "AI-Powered", desc: "Deskripsikan ide, AI generate PRD lengkap dengan reasoning model cx/gpt-5.5." },
  { icon: "📋", title: "PRD Terstruktur", desc: "Overview, goals, user stories, fitur berprioritas, tech stack, sampai roadmap." },
  { icon: "🔀", title: "User Flow", desc: "Flowchart alur pengguna otomatis, dirender langsung dengan Mermaid." },
  { icon: "🗂️", title: "ERD + Tabel", desc: "Entity Relationship Diagram plus skema tabel backend yang konsisten." },
  { icon: "🛢️", title: "SQL DDL", desc: "CREATE TABLE siap jalan di MySQL, lengkap dengan foreign key." },
  { icon: "📤", title: "Export", desc: "Download Markdown, salin ke clipboard, simpan riwayat per project." },
];

const steps = [
  { n: 1, title: "Deskripsikan", desc: "Ketik ide project kamu." },
  { n: 2, title: "Clarify", desc: "AI tanya detail penting." },
  { n: 3, title: "Generate", desc: "PRD + Flow + ERD + tabel jadi." },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main style={{ position: "relative", overflow: "hidden" }}>
        {/* animated background blobs */}
        <div
          className="blob"
          style={{ width: 360, height: 360, background: "#ff6b35", top: -80, left: -60 }}
        />
        <div
          className="blob"
          style={{ width: 320, height: 320, background: "#ffb347", top: 120, right: -80, animationDelay: "3s" }}
        />

        <div style={{ maxWidth: 1080, margin: "0 auto", padding: "0 20px", position: "relative", zIndex: 1 }}>
          {/* Hero */}
          <section style={{ padding: "84px 0 56px", textAlign: "center" }}>
            <div
              className="fade-up"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "7px 16px",
                borderRadius: 999,
                background: "var(--surface)",
                border: "1px solid var(--border)",
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 28,
                color: "var(--primary-deep)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              ⚡ Flow · ERD · Tabel Backend · SQL DDL
            </div>

            <div className="fade-up d1 floaty" style={{ marginBottom: 22, display: "flex", justifyContent: "center" }}>
              <div className="pulse-glow" style={{ borderRadius: 22, lineHeight: 0 }}>
                <Logo size={76} />
              </div>
            </div>

            <h1
              className="fade-up d2"
              style={{ fontSize: "clamp(38px, 6.2vw, 64px)", lineHeight: 1.06, margin: "0 0 20px", fontWeight: 850, letterSpacing: "-0.02em" }}
            >
              Dari Ide ke <span className="hero-grad-text">PRD Lengkap</span>
              <br />
              dalam hitungan detik
            </h1>

            <p
              className="fade-up d3"
              style={{ fontSize: 19, color: "var(--text-muted)", maxWidth: 620, margin: "0 auto 34px", lineHeight: 1.6 }}
            >
              Deskripsikan project kamu, AI generate PRD lengkap dengan user flow,
              ERD, skema tabel backend, dan SQL DDL siap pakai.
            </p>

            <div className="fade-up d4" style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/app" className="btn-primary" style={{ fontSize: 16, padding: "15px 30px" }}>
                Mulai Sekarang →
              </Link>
              <a href="#fitur" className="btn-ghost" style={{ fontSize: 16, padding: "14px 28px" }}>
                Pelajari
              </a>
            </div>

            {/* mini stats */}
            <div
              className="fade-up d5"
              style={{ display: "flex", gap: 34, justifyContent: "center", flexWrap: "wrap", marginTop: 48 }}
            >
              {[
                { big: "12+", small: "PRD Sections" },
                { big: "7", small: "Workflow Phases" },
                { big: "Flow+ERD", small: "Auto-generated" },
              ].map((s) => (
                <div key={s.small} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 26, fontWeight: 850 }} className="gradient-text">{s.big}</div>
                  <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{s.small}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Features */}
          <section id="fitur" style={{ padding: "48px 0" }}>
            <h2 className="fade-up" style={{ textAlign: "center", fontSize: 33, fontWeight: 800, margin: "0 0 42px", letterSpacing: "-0.02em" }}>
              Fitur Utama
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18 }}>
              {features.map((f, i) => (
                <div key={f.title} className={`card lift fade-up d${(i % 6) + 1}`} style={{ padding: 26 }}>
                  <div
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 13,
                      background: "var(--surface-2)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 26,
                      marginBottom: 14,
                    }}
                  >
                    {f.icon}
                  </div>
                  <h3 style={{ margin: "0 0 8px", fontSize: 19, fontWeight: 700 }}>{f.title}</h3>
                  <p style={{ margin: 0, color: "var(--text-muted)", lineHeight: 1.6 }}>{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* How it works */}
          <section style={{ padding: "60px 0" }}>
            <h2 className="fade-up" style={{ textAlign: "center", fontSize: 33, fontWeight: 800, margin: "0 0 42px", letterSpacing: "-0.02em" }}>
              Cara Kerja
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 18 }}>
              {steps.map((s, i) => (
                <div key={s.n} className={`card lift fade-up d${i + 1}`} style={{ padding: 30, textAlign: "center" }}>
                  <div
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 15,
                      background: "var(--grad)",
                      color: "#fff",
                      fontSize: 22,
                      fontWeight: 800,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 16,
                      boxShadow: "var(--shadow-md)",
                    }}
                  >
                    {s.n}
                  </div>
                  <h3 style={{ margin: "0 0 8px", fontSize: 19, fontWeight: 700 }}>{s.title}</h3>
                  <p style={{ margin: 0, color: "var(--text-muted)" }}>{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section style={{ padding: "40px 0 96px" }}>
            <div
              className="fade-up"
              style={{
                padding: "52px 28px",
                textAlign: "center",
                background: "var(--grad)",
                borderRadius: 22,
                boxShadow: "var(--shadow-md)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <h2 style={{ color: "#fff", fontSize: 32, fontWeight: 850, margin: "0 0 12px", letterSpacing: "-0.02em" }}>
                Siap bikin PRD?
              </h2>
              <p style={{ color: "rgba(255,255,255,0.92)", margin: "0 0 26px", fontSize: 17 }}>
                Mulai gratis. Dari ide jadi dokumen teknis lengkap.
              </p>
              <Link
                href="/app"
                style={{
                  display: "inline-block",
                  background: "#fff",
                  color: "var(--primary-deep)",
                  padding: "14px 32px",
                  borderRadius: 14,
                  fontWeight: 800,
                  fontSize: 16,
                }}
              >
                Get Started →
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
