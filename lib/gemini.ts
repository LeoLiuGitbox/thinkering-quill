/**
 * OpenAI compatibility layer for routes that previously imported lib/gemini.ts.
 */

import type { ResponseStreamEvent } from "openai/resources/responses/responses";
import { OPENAI_TEXT_MODEL, chatOpenAI } from "@/lib/openai";
import OpenAI from "openai";

let _openai: OpenAI | null = null;
function getClient(): OpenAI {
  if (!_openai) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("OPENAI_API_KEY is not set");
    _openai = new OpenAI({ apiKey });
  }
  return _openai;
}

// ─── Retry helper ─────────────────────────────────────────────────────────────

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastErr = err;
      const status = (err as { status?: number })?.status;
      if ((status === 429 || status === 500 || status === 503) && attempt < maxRetries - 1) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

export async function chat(
  system: string,
  user: string,
  maxTokens = 4096
): Promise<string> {
  return withRetry(() => chatOpenAI(system, user, maxTokens));
}

export async function chatPro(
  system: string,
  user: string,
  maxTokens = 16384
): Promise<string> {
  return withRetry(() => chatOpenAI(system, user, maxTokens));
}

export async function chatFlash(
  system: string,
  user: string,
  maxTokens = 16384
): Promise<string> {
  return withRetry(() => chatOpenAI(system, user, maxTokens));
}

export async function* stream(
  system: string,
  userMessages: { role: "user" | "model"; content: string }[],
  maxTokens = 2048
): AsyncGenerator<string> {
  const input = userMessages
    .map((m) => `${m.role === "model" ? "Assistant" : "User"}: ${m.content}`)
    .join("\n\n");
  const result = getClient().responses.stream({
    model: OPENAI_TEXT_MODEL,
    instructions: system,
    input,
    max_output_tokens: maxTokens,
  });
  for await (const chunk of result) {
    const event = chunk as ResponseStreamEvent;
    if (event.type === "response.output_text.delta") {
      yield event.delta;
    }
  }
}

export function parseJSON<T>(raw: string): T {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  return JSON.parse(cleaned) as T;
}
