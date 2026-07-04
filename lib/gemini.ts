import Anthropic from "@anthropic-ai/sdk";
import { prisma } from "@/lib/prisma";

export const ANTHROPIC_TEXT_MODEL =
  process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5";

type AnthropicSettings = {
  apiKey: string;
  model: string;
};

type ConversationMessage = {
  role: "user" | "model";
  content: string;
};

async function getStoredSetting(key: string): Promise<string | undefined> {
  try {
    const row = await prisma.appSettings.findUnique({ where: { key } });
    return row?.value?.trim() || undefined;
  } catch {
    return undefined;
  }
}

async function getAnthropicSettings(): Promise<AnthropicSettings> {
  const apiKey =
    (await getStoredSetting("anthropic_api_key")) ||
    process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not set");
  }

  return {
    apiKey,
    model:
      (await getStoredSetting("anthropic_model")) ||
      ANTHROPIC_TEXT_MODEL,
  };
}

function createClient(apiKey: string) {
  return new Anthropic({ apiKey });
}

function getStatus(error: unknown) {
  const status = (error as { status?: number })?.status;
  if (typeof status === "number") return status;

  const message = error instanceof Error ? error.message : String(error);
  const match = message.match(/\b(\d{3})\b/);
  return match ? Number(match[1]) : undefined;
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastErr = err;
      const status = getStatus(err);
      if ((status === 429 || status === 500 || status === 503) && attempt < maxRetries - 1) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

function readTextBlock(content: Anthropic.Message["content"]) {
  return content
    .map((block) => block.type === "text" ? block.text : "")
    .join("")
    .trim();
}

export async function chatAnthropic(
  system: string,
  user: string,
  maxTokens = 4096,
  modelName?: string,
  apiKeyOverride?: string
): Promise<string> {
  const settings = apiKeyOverride && modelName ? null : await getAnthropicSettings();
  const client = createClient(apiKeyOverride || settings!.apiKey);
  const response = await client.messages.create({
    model: modelName || settings!.model,
    max_tokens: maxTokens,
    temperature: 0.7,
    system,
    messages: [{ role: "user", content: user }],
  });

  return readTextBlock(response.content);
}

export async function chat(
  system: string,
  user: string,
  maxTokens = 4096
): Promise<string> {
  return withRetry(async () => {
    const settings = await getAnthropicSettings();
    return chatAnthropic(system, user, maxTokens, settings.model, settings.apiKey);
  });
}

export async function chatPro(
  system: string,
  user: string,
  maxTokens = 16384
): Promise<string> {
  return chat(system, user, maxTokens);
}

export async function chatFlash(
  system: string,
  user: string,
  maxTokens = 16384
): Promise<string> {
  return chat(system, user, maxTokens);
}

export async function* stream(
  system: string,
  userMessages: ConversationMessage[],
  maxTokens = 2048
): AsyncGenerator<string> {
  const settings = await getAnthropicSettings();
  const client = createClient(settings.apiKey);
  const messages: Anthropic.MessageParam[] = userMessages.map((message) => ({
    role: message.role === "model" ? "assistant" : "user",
    content: message.content,
  }));

  const streamResult = client.messages.stream({
    model: settings.model,
    max_tokens: maxTokens,
    temperature: 0.7,
    system,
    messages,
  });

  for await (const event of streamResult) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      yield event.delta.text;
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
