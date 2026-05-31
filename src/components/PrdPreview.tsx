import React from "react";

/**
 * Mockup visual dari PRD yang dihasilkan — dipajang di landing page
 * supaya pengunjung langsung paham output-nya seperti apa:
 * sections, user flow, ERD, tabel, dan SQL DDL.
 */
export function PrdPreview() {
  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 18,
        boxShadow: "var(--shadow-md)",
        overflow: "hidden",
        width: "100%",
        maxWidth: 460,
      }}
    >
      {/* window bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 7,
          padding: "11px 14px",
          borderBottom: "1px solid var(--border)",
          background: "var(--surface-2)",
        }}
      >
        <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#ff5f57" }} />
        <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#febc2e" }} />
        <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#28c840" }} />
        <span style={{ marginLeft: 8, fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>
          PRD — Aplikasi Kasir UMKM
        </span>
      </div>

      <div style={{ padding: 18, display: "grid", gap: 14 }}>
        {/* title + tag */}
        <div>
          <div style={{ fontSize: 17, fontWeight: 800, marginBottom: 4 }}>
            PRD: Aplikasi Kasir UMKM
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["Overview", "User Stories", "Tech Stack"].map((t) => (
              <span
                key={t}
                style={{
                  fontSize: 10.5,
                  fontWeight: 600,
                  padding: "3px 9px",
                  borderRadius: 999,
                  background: "var(--surface-2)",
                  border: "1px solid var(--border)",
                  color: "var(--text-muted)",
                }}
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* User Flow */}
        <PreviewBlock label="🔀 User Flow">
          <svg viewBox="0 0 300 56" style={{ width: "100%", height: 56 }}>
            {[
              { x: 6, t: "Mulai" },
              { x: 86, t: "Login" },
              { x: 166, t: "Transaksi" },
              { x: 250, t: "Selesai" },
            ].map((n, i) => (
              <g key={i}>
                <rect x={n.x} y={18} width={i === 2 ? 64 : 48} height={20} rx={6} fill="var(--surface-2)" stroke="var(--primary)" strokeWidth={1.2} />
                <text x={n.x + (i === 2 ? 32 : 24)} y={31.5} textAnchor="middle" fontSize="8.5" fill="var(--text)" fontWeight="600">{n.t}</text>
              </g>
            ))}
            {[58, 138, 232].map((x, i) => (
              <line key={i} x1={x} y1={28} x2={x + 26} y2={28} stroke="var(--primary)" strokeWidth={1.4} markerEnd="url(#arr)" />
            ))}
            <defs>
              <marker id="arr" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
                <path d="M0,0 L6,3 L0,6 Z" fill="var(--primary)" />
              </marker>
            </defs>
          </svg>
        </PreviewBlock>

        {/* ERD */}
        <PreviewBlock label="🗂️ ERD + Tabel">
          <div style={{ display: "flex", gap: 8 }}>
            {[
              { t: "users", c: ["id PK", "name", "role"] },
              { t: "orders", c: ["id PK", "user_id FK", "total"] },
              { t: "items", c: ["id PK", "order_id FK", "qty"] },
            ].map((tb) => (
              <div key={tb.t} style={{ flex: 1, border: "1px solid var(--border)", borderRadius: 7, overflow: "hidden" }}>
                <div style={{ background: "var(--grad)", color: "#fff", fontSize: 9.5, fontWeight: 700, padding: "3px 6px" }}>{tb.t}</div>
                {tb.c.map((col) => (
                  <div key={col} style={{ fontSize: 8.5, padding: "2.5px 6px", color: "var(--text-muted)", borderTop: "1px solid var(--border)", fontFamily: "monospace" }}>{col}</div>
                ))}
              </div>
            ))}
          </div>
        </PreviewBlock>

        {/* SQL */}
        <PreviewBlock label="🛢️ SQL DDL">
          <pre style={{ margin: 0, fontSize: 9.5, lineHeight: 1.5, padding: 10, borderRadius: 7, background: "var(--surface-2)", border: "1px solid var(--border)", overflow: "hidden" }}>
{`CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  total DECIMAL(12,2),
  FOREIGN KEY (user_id)
    REFERENCES users(id)
);`}
          </pre>
        </PreviewBlock>
      </div>
    </div>
  );
}

function PreviewBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", marginBottom: 6 }}>{label}</div>
      {children}
    </div>
  );
}
