"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { ThemeToggle } from "./ThemeToggle";
import { Logo } from "./Logo";

export function Navbar() {
  const { data: session, status } = useSession();

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        backdropFilter: "blur(10px)",
        background: "color-mix(in srgb, var(--bg) 80%, transparent)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <nav
        style={{
          maxWidth: 1080,
          margin: "0 auto",
          padding: "12px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: 18 }}>
          <Logo size={30} />
          <span>Taka<span className="gradient-text">PRD</span></span>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <ThemeToggle />
          {status === "loading" ? null : session?.user ? (
            <>
              <Link href="/app" className="btn-ghost" style={{ padding: "8px 14px" }}>
                Dashboard
              </Link>
              <button onClick={() => signOut()} className="btn-ghost" style={{ padding: "8px 14px" }}>
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost" style={{ padding: "8px 14px" }}>
                Masuk
              </Link>
              <Link href="/register" className="btn-primary" style={{ padding: "9px 18px" }}>
                Daftar
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
