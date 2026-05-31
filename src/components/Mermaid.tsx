"use client";

import { useEffect, useRef, useState } from "react";

let mermaidPromise: Promise<typeof import("mermaid").default> | null = null;
function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid").then((m) => m.default);
  }
  return mermaidPromise;
}

let idCounter = 0;

export function Mermaid({ code }: { code: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [svg, setSvg] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    if (!code?.trim()) return;

    (async () => {
      try {
        const mermaid = await loadMermaid();
        const isDark = document.documentElement.classList.contains("dark");
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? "dark" : "default",
          themeVariables: {
            primaryColor: "#ff6b35",
            primaryBorderColor: "#e8551f",
            lineColor: isDark ? "#a89c92" : "#6b6b7b",
            fontFamily: "system-ui, sans-serif",
          },
          securityLevel: "strict",
        });
        const id = `mmd-${++idCounter}`;
        const { svg } = await mermaid.render(id, code.trim());
        if (!cancelled) {
          setSvg(svg);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Diagram gagal dirender");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [code]);

  if (error) {
    return (
      <div className="card" style={{ padding: 16 }}>
        <p style={{ color: "var(--text-muted)", margin: "0 0 8px" }}>
          Diagram tidak bisa dirender. Sumber:
        </p>
        <pre style={{ overflow: "auto", fontSize: 12 }}>{code}</pre>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="card"
      style={{ padding: 18, overflow: "auto" }}
      // mermaid output is generated locally from our own AI content; strict mode sanitizes
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
