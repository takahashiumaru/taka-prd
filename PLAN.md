# Web PRD Generator — Plan

## Konsep
User ketik ide project → AI clarify (tanya detail jika kurang) → generate paket dokumen PRD + workflow + diagram teknis lengkap → export / simpan / share.
Referensi: flowprd.biz.id (8 dokumen, 12 section, 7 fase) + ngodingpakeai.com (flow "Bikin PRD" bahasa Indonesia, multi-model).

## Output PRD — HARUS LENGKAP (level teknis)
Setiap generate menghasilkan dokumen yang lengkap, termasuk:

1. **Overview & Goals** — ringkasan, problem, objective, target user
2. **User Stories & Use Cases** — peran + skenario
3. **Fitur** — daftar fitur + prioritas (MoSCoW)
4. **User Flow / Flowchart** — alur pengguna (Mermaid `flowchart`)
5. **ERD (Entity Relationship Diagram)** — entitas, relasi, kardinalitas (Mermaid `erDiagram`)
6. **Skema Tabel Backend / Database** — nama tabel, kolom, tipe data, PK/FK, index, constraint (format tabel + SQL DDL)
7. **API / Endpoint** — daftar endpoint, method, request/response (REST)
8. **Arsitektur Sistem** — komponen + diagram arsitektur
9. **Tech Stack & Requirements** — frontend, backend, DB, infra
10. **Development Workflow** — 7 fase: Discovery → Design → Development → Testing → Deploy → Launch → Iterate
11. **Roadmap & Timeline** — milestone
12. **Risk & Mitigation** — risiko teknis & bisnis

Diagram pakai **Mermaid** (flowchart, erDiagram, sequence) supaya bisa dirender di web + di-export.
Skema tabel ditampilkan dua bentuk: **tabel ringkas** (kolom/tipe/keterangan) + **SQL DDL** siap pakai.

## Fitur Web (MVP)
- Input ide → AI clarify
- Generate semua dokumen di atas (streaming + reasoning view)
- Render Mermaid diagram (flow, ERD) langsung di halaman
- Tab/section navigasi antar dokumen
- Export: Markdown / Text / HTML / PDF + copy per section
- Riwayat PRD per user (history)
- Google login

## Stack
- Next.js + TypeScript + Tailwind (App Router)
- Prisma + DB (SQLite untuk MVP / MySQL kalau mau sejalan Taka)
- NextAuth (Google login)
- AI via 9Router `cx/gpt-5.5` (streaming), opsi pilih model lain
- Mermaid.js untuk render diagram
- Deploy: VPS + Nginx + domain baru

## Desain
- Mobile-first native feel, dark + light mode
- Surface solid clean (kurangi glass), command palette (Cmd+K) untuk desktop
- Tema warna: TBD (ikut Taka navy/blue/cyan atau brand baru)

## Keputusan yang ditunggu
1. Nama + domain
2. Tema warna
3. Database: SQLite vs MySQL
4. Quota/pricing sekarang atau MVP unlimited
5. Model AI default cx/gpt-5.5 saja atau kasih pilihan ke user
