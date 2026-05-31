// PRD generation — prompt builder & types
// The AI returns a single JSON object with all PRD blocks.

export interface PrdResult {
  title: string;
  overview: string;
  goals: string[];
  userStories: { as: string; want: string; so: string }[];
  features: { name: string; priority: "P0" | "P1" | "P2"; desc: string }[];
  techStack: { layer: string; choice: string; reason: string }[];
  flowMermaid: string; // flowchart TD ...
  erdMermaid: string; // erDiagram ...
  tables: {
    name: string;
    columns: {
      name: string;
      type: string;
      key?: "PK" | "FK" | "UNIQUE" | "";
      nullable?: boolean;
      note?: string;
    }[];
  }[];
  sqlDdl: string; // ready-to-run CREATE TABLE statements
  apiEndpoints: {
    method: string;
    path: string;
    desc: string;
    req?: string;
    res?: string;
  }[];
  architecture: string;
  workflow: { phase: string; tasks: string[] }[];
  roadmap: { milestone: string; items: string[] }[];
  risks: { risk: string; mitigation: string }[];
}

const SYSTEM = `Kamu adalah senior product manager + software architect.
Tugasmu membuat Product Requirements Document (PRD) lengkap dan teknis dalam BAHASA INDONESIA.
PRD harus actionable, spesifik, dan langsung bisa dipakai tim development.

WAJIB menghasilkan:
- User flow (flowchart) dalam sintaks Mermaid yang VALID.
- ERD (Entity Relationship Diagram) dalam sintaks Mermaid 'erDiagram' yang VALID.
- Skema tabel backend lengkap (kolom, tipe, PK/FK).
- SQL DDL (CREATE TABLE) yang siap dijalankan di MySQL.
- API endpoints utama.

Aturan Mermaid:
- flowMermaid harus diawali 'flowchart TD' atau 'flowchart LR'.
- erdMermaid harus diawali 'erDiagram'.
- Jangan pakai karakter yang merusak sintaks Mermaid. Gunakan label sederhana.
- Jangan bungkus dengan tripleback-tick di dalam nilai JSON.

Output HANYA berupa JSON valid sesuai skema yang diminta. Tanpa teks lain, tanpa markdown fence.`;

export function buildPrdPrompt(idea: string, clarifyQA?: string): {
  system: string;
  user: string;
} {
  const schema = `{
  "title": string,
  "overview": string (2-3 paragraf),
  "goals": string[],
  "userStories": [{"as": string, "want": string, "so": string}],
  "features": [{"name": string, "priority": "P0"|"P1"|"P2", "desc": string}],
  "techStack": [{"layer": string, "choice": string, "reason": string}],
  "flowMermaid": string (valid Mermaid flowchart),
  "erdMermaid": string (valid Mermaid erDiagram),
  "tables": [{"name": string, "columns": [{"name": string, "type": string, "key": "PK"|"FK"|"UNIQUE"|"", "nullable": boolean, "note": string}]}],
  "sqlDdl": string (CREATE TABLE statements untuk MySQL, lengkap dengan FK),
  "apiEndpoints": [{"method": string, "path": string, "desc": string, "req": string, "res": string}],
  "architecture": string (penjelasan arsitektur sistem),
  "workflow": [{"phase": string, "tasks": string[]}] (7 fase: Discovery, Design, Development, Testing, Deploy, Launch, Iterate),
  "roadmap": [{"milestone": string, "items": string[]}],
  "risks": [{"risk": string, "mitigation": string}]
}`;

  const user = `Buat PRD lengkap untuk project berikut.

IDE PROJECT:
${idea}
${clarifyQA ? `\nDETAIL TAMBAHAN:\n${clarifyQA}` : ""}

Hasilkan JSON persis dengan struktur ini (semua field wajib diisi, bahasa Indonesia):
${schema}

Pastikan flowMermaid, erdMermaid, tables, dan sqlDdl konsisten satu sama lain (nama entity/tabel sama).`;

  return { system: SYSTEM, user };
}

// ─── Split prompts (3 paralel) ────────────────────────────────────────
// Generate PRD penuh dalam 1 call = ~10k token / ~290s (kelamaan, timeout).
// Solusi: pecah jadi 3 bagian yang di-fetch paralel lalu digabung.

function ctx(idea: string, clarifyQA?: string): string {
  return `IDE PROJECT:\n${idea}${clarifyQA ? `\n\nDETAIL TAMBAHAN:\n${clarifyQA}` : ""}`;
}

/** Bagian 1: title, overview, goals, userStories, features. */
export function buildCorePrompt(idea: string, clarifyQA?: string) {
  return {
    system: SYSTEM,
    user: `${ctx(idea, clarifyQA)}

Hasilkan HANYA JSON (bahasa Indonesia, tanpa fence) dengan struktur:
{
  "title": string,
  "overview": string (2-3 paragraf),
  "goals": string[],
  "userStories": [{"as": string, "want": string, "so": string}],
  "features": [{"name": string, "priority": "P0"|"P1"|"P2", "desc": string}]
}`,
  };
}

/** Bagian 2a: techStack, flowMermaid, apiEndpoints, architecture. */
export function buildTechPrompt(idea: string, clarifyQA?: string) {
  return {
    system: SYSTEM,
    user: `${ctx(idea, clarifyQA)}

Hasilkan HANYA JSON (bahasa Indonesia, tanpa fence) berisi spesifikasi sistem.
flowMermaid HARUS diawali 'flowchart TD' dengan label sederhana.
{
  "techStack": [{"layer": string, "choice": string, "reason": string}],
  "flowMermaid": string,
  "apiEndpoints": [{"method": string, "path": string, "desc": string, "req": string, "res": string}],
  "architecture": string
}`,
  };
}

/** Bagian 2b: erdMermaid, tables, sqlDdl (bagian data — paling berat). */
export function buildDataPrompt(idea: string, clarifyQA?: string) {
  return {
    system: SYSTEM,
    user: `${ctx(idea, clarifyQA)}

Hasilkan HANYA JSON (bahasa Indonesia, tanpa fence) berisi desain DATABASE.
erdMermaid HARUS diawali 'erDiagram'. sqlDdl = CREATE TABLE siap jalan di MySQL (lengkap FK).
Nama tabel di tables, erdMermaid, dan sqlDdl WAJIB konsisten.
{
  "erdMermaid": string,
  "tables": [{"name": string, "columns": [{"name": string, "type": string, "key": "PK"|"FK"|"UNIQUE"|"", "nullable": boolean, "note": string}]}],
  "sqlDdl": string
}`,
  };
}

/** Bagian 3: workflow, roadmap, risks. */
export function buildPlanPrompt(idea: string, clarifyQA?: string) {
  return {
    system: SYSTEM,
    user: `${ctx(idea, clarifyQA)}

Hasilkan HANYA JSON RINGKAS (bahasa Indonesia, tanpa fence). Batasi setiap array maksimal 4 item, setiap task maksimal 7 kata.
{
  "workflow": [{"phase": string, "tasks": string[]}] (4 fase: Discovery, Build, Launch, Iterate),
  "roadmap": [{"milestone": string, "items": string[]}],
  "risks": [{"risk": string, "mitigation": string}]
}`,
  };
}

/** Build clarifying questions prompt — AI asks for missing details. */
export function buildClarifyPrompt(idea: string): {
  system: string;
  user: string;
} {
  return {
    system:
      "Kamu product manager. Dari ide project user, buat 3-5 pertanyaan klarifikasi singkat (bahasa Indonesia) untuk melengkapi PRD. Output JSON: {\"questions\": string[]}. Hanya JSON.",
    user: `Ide project: ${idea}\n\nBuat pertanyaan klarifikasi penting (target user, platform, fitur inti, batasan, integrasi).`,
  };
}

/** Extract a JSON object from possibly-fenced model output. */
export function extractJson(raw: string): unknown {
  let s = raw.trim();
  // strip ```json ... ``` fences
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) s = fence[1].trim();
  // find first { and last }
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    s = s.slice(start, end + 1);
  }
  return JSON.parse(s);
}
