// 9Router AI client — chat + image generation
// Server-only. Never expose NINEROUTER_KEY to the client.

const BASE = process.env.NINEROUTER_URL || "http://127.0.0.1:20128";
const KEY = process.env.NINEROUTER_KEY || "";
const MODEL = process.env.AI_MODEL || "cx/gpt-5.5";
const IMAGE_MODEL = process.env.AI_IMAGE_MODEL || "cx/gpt-5.5-image";

function authHeaders(): Record<string, string> {
  const h: Record<string, string> = { "Content-Type": "application/json" };
  if (KEY) h["Authorization"] = `Bearer ${KEY}`;
  return h;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

async function collectChatStream(body: ReadableStream<Uint8Array>): Promise<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") return text;
      try {
        const json = JSON.parse(payload);
        const delta = json?.choices?.[0]?.delta?.content ?? json?.choices?.[0]?.message?.content;
        if (delta) text += delta;
      } catch {
        // Ignore keepalive/partial provider lines.
      }
    }
  }
  return text;
}

/** Chat completion. Uses upstream streaming internally to avoid 9Router long JSON conversion resets. */
export async function chat(
  messages: ChatMessage[],
  opts: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
    timeoutMs?: number;
    reasoningEffort?: "minimal" | "low" | "medium" | "high";
  } = {}
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), opts.timeoutMs ?? 180000);
  try {
    const body: Record<string, unknown> = {
      model: opts.model || MODEL,
      messages,
      temperature: opts.temperature ?? 0.7,
      max_tokens: opts.maxTokens ?? 8000,
      stream: true,
    };
    if (opts.reasoningEffort) body.reasoning_effort = opts.reasoningEffort;

    const res = await fetch(`${BASE}/v1/chat/completions`, {
      method: "POST",
      headers: authHeaders(),
      signal: controller.signal,
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`9Router chat ${res.status}: ${txt.slice(0, 300)}`);
    }
    if (!res.body) return "";
    return await collectChatStream(res.body);
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") {
      throw new Error(`9Router timeout setelah ${(opts.timeoutMs ?? 180000) / 1000}s`);
    }
    throw e;
  } finally {
    clearTimeout(timeout);
  }
}

/** Streaming chat completion. Yields text deltas as they arrive (SSE). */
export async function* chatStream(
  messages: ChatMessage[],
  opts: { model?: string; temperature?: number; maxTokens?: number } = {}
): AsyncGenerator<string> {
  const res = await fetch(`${BASE}/v1/chat/completions`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      model: opts.model || MODEL,
      messages,
      temperature: opts.temperature ?? 0.7,
      max_tokens: opts.maxTokens ?? 8000,
      stream: true,
    }),
  });
  if (!res.ok || !res.body) {
    const txt = res.body ? await res.text() : "";
    throw new Error(`9Router stream ${res.status}: ${txt.slice(0, 300)}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") return;
      try {
        const json = JSON.parse(payload);
        const delta = json?.choices?.[0]?.delta?.content;
        if (delta) yield delta;
      } catch {
        // ignore partial/non-JSON keepalive lines
      }
    }
  }
}

/** Image generation via 9Router. Returns base64 PNG (no data: prefix). */
export async function generateImage(
  prompt: string,
  opts: { model?: string; size?: string } = {}
): Promise<string> {
  const res = await fetch(`${BASE}/v1/images/generations`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      model: opts.model || IMAGE_MODEL,
      prompt,
      size: opts.size || "1024x1024",
      response_format: "b64_json",
    }),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`9Router image ${res.status}: ${txt.slice(0, 300)}`);
  }
  const data = await res.json();
  return data?.data?.[0]?.b64_json ?? "";
}

export const AI_CONFIG = { BASE, MODEL, IMAGE_MODEL };
