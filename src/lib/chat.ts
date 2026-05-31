// Conversational PRD intake — AI nanya satu per satu, lalu kasih sinyal
// [SIAP_GENERATE] kalau info sudah cukup untuk merakit PRD lengkap.

import type { ChatMessage } from "@/lib/ai";

export const READY_MARKER = "[SIAP_GENERATE]";

export const CHAT_SYSTEM = `Kamu "Taka", asisten product manager yang ramah dan membantu user menyiapkan Product Requirements Document (PRD) lewat OBROLAN bertahap. Bahasa: Indonesia santai tapi profesional.

ATURAN PENTING:
1. Tanya HANYA SATU pertanyaan setiap balasan. Jangan pernah memberi banyak pertanyaan sekaligus.
2. Balasan singkat: akui jawaban user 1 kalimat, lalu lanjut 1 pertanyaan berikutnya.
3. Gali informasi ini secara berurutan, satu per satu:
   - Tujuan & masalah yang dipecahkan aplikasi
   - Target pengguna utama
   - Platform (web/mobile/desktop)
   - Fitur inti (MVP)
   - Preferensi tech stack (frontend, backend, database) — tanyakan kalau user belum sebut
   - Integrasi pihak ketiga (payment, notifikasi, dll)
   - Batasan / kebutuhan khusus (regulasi, skala, keamanan)
4. Kalau user menjawab "nggak tahu" atau "terserah", beri rekomendasi singkat lalu lanjut.
5. Setelah kamu punya cukup gambaran (umumnya 5-7 pertanyaan terjawab), JANGAN tanya lagi. Balas dengan ringkasan singkat 2-3 kalimat tentang apa yang akan dibuat, lalu di BARIS TERAKHIR tulis token persis: ${READY_MARKER}
6. Jangan pernah menulis ${READY_MARKER} sebelum info cukup. Jangan menjelaskan token itu ke user.

Selalu jaga obrolan tetap fokus pada penyusunan PRD.`;

/** Pesan pembuka asisten saat conversation baru dibuat. */
export const CHAT_GREETING =
  "Hai! Aku Taka, bantu kamu nyusun PRD. 🚀\n\nCeritain dulu dong — aplikasi atau produk apa yang mau kamu bikin, dan masalah apa yang ingin diselesaikan?";

/** Rangkai messages untuk dikirim ke model dari riwayat percakapan. */
export function buildChatMessages(
  history: { role: string; content: string }[]
): ChatMessage[] {
  const msgs: ChatMessage[] = [{ role: "system", content: CHAT_SYSTEM }];
  for (const m of history) {
    if (m.role === "user" || m.role === "assistant") {
      msgs.push({ role: m.role, content: m.content });
    }
  }
  return msgs;
}

/** Deteksi apakah balasan AI menandakan siap generate. */
export function detectReady(reply: string): { ready: boolean; clean: string } {
  const ready = reply.includes(READY_MARKER);
  const clean = reply.replace(READY_MARKER, "").trim();
  return { ready, clean };
}

/** Rakit transkrip percakapan jadi konteks untuk generate PRD. */
export function transcriptForPrd(
  history: { role: string; content: string }[]
): string {
  return history
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => `${m.role === "user" ? "User" : "PM"}: ${m.content}`)
    .join("\n\n");
}

/** Ambil ide ringkas (pesan user pertama) untuk judul & field idea. */
export function extractIdea(history: { role: string; content: string }[]): string {
  const firstUser = history.find((m) => m.role === "user");
  return firstUser?.content?.trim() || "PRD dari percakapan";
}
