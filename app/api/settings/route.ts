import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { OPENAI_IMAGE_MODEL, OPENAI_TEXT_MODEL } from "@/lib/openai";

const ALLOWED_KEYS = [
  "ai_platform",        // "openai"; older values may exist from previous providers
  "anthropic_api_key",
  "openai_api_key",
  "google_ai_key",
  "anthropic_model",    // e.g. "claude-sonnet-4-5"
  "openai_text_model",  // e.g. "gpt-5.4-mini"
  "openai_image_model", // e.g. "gpt-image-2"
  "gemini_pro_model",   // e.g. "gemini-2.5-pro-latest"
  "gemini_flash_model", // e.g. "gemini-2.0-flash-lite"
];

/** GET /api/settings — returns all settings (keys only, values masked for API keys) */
export async function GET() {
  try {
    const rows = await prisma.appSettings.findMany();
    const settings: Record<string, string> = {};
    for (const row of rows) {
      if (row.key.endsWith("_api_key") && row.value) {
        // Mask key: show first 8 + last 4 chars
        const v = row.value;
        settings[row.key] = v.length > 12
          ? v.slice(0, 8) + "…" + v.slice(-4)
          : "••••••••";
      } else {
        settings[row.key] = row.value;
      }
    }
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
  }
}

/** PUT /api/settings — upsert one or more settings */
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json() as Record<string, string>;
    const updated: string[] = [];

    for (const [key, value] of Object.entries(body)) {
      if (!ALLOWED_KEYS.includes(key)) continue;
      await prisma.appSettings.upsert({
        where: { key },
        create: { key, value },
        update: { value },
      });
      updated.push(key);
    }

    return NextResponse.json({ ok: true, updated });
  } catch (error) {
    console.error("PUT /api/settings error:", error);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}

/** POST /api/settings/test — test an API key by making a real call */
export async function POST(request: NextRequest) {
  try {
    const { type } = await request.json() as { type: "text" | "image" };

    // Read actual key from DB (unmasked)
    const rows = await prisma.appSettings.findMany();
    const s: Record<string, string> = {};
    for (const r of rows) s[r.key] = r.value;

    const platform = "openai";

    if (type === "text") {
      const key = s.openai_api_key || process.env.OPENAI_API_KEY;
      if (!key) return NextResponse.json({ ok: false, error: "No OpenAI API key saved" });

      const model = OPENAI_TEXT_MODEL;
      const res = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { "Authorization": `Bearer ${key}`, "content-type": "application/json" },
        body: JSON.stringify({
          model,
          input: "Reply with exactly: TEST_OK",
          max_output_tokens: 64,
        }),
      });
      const data = await res.json() as { output_text?: string; error?: {message: string} };
      if (!res.ok) return NextResponse.json({ ok: false, error: data.error?.message || "API error" });
      return NextResponse.json({ ok: true, response: data.output_text?.trim() || "", model, platform });
    }

    if (type === "image") {
      const key = s.openai_api_key || process.env.OPENAI_API_KEY;
      if (!key) return NextResponse.json({ ok: false, error: "No OpenAI API key saved (DALL-E requires OpenAI)" });

      const model = OPENAI_IMAGE_MODEL;
      const res = await fetch("https://api.openai.com/v1/images/generations", {
        method: "POST",
        headers: { "Authorization": `Bearer ${key}`, "content-type": "application/json" },
        body: JSON.stringify({
          model,
          prompt: "A single glowing golden feather quill on a dark blue background. Minimal, simple.",
          n: 1,
          size: "1024x1024",
          quality: "low",
          output_format: "png",
        }),
      });

      // Read as text first to avoid crash on empty/non-JSON body
      const raw = await res.text();
      let data: { data?: { b64_json?: string; url?: string }[]; error?: { message: string } } = {};
      try { data = JSON.parse(raw); } catch {
        return NextResponse.json({ ok: false, error: `Unexpected response (HTTP ${res.status}): ${raw.slice(0, 200)}` });
      }
      if (!res.ok) return NextResponse.json({ ok: false, error: data.error?.message || `HTTP ${res.status}` });
      const image = data.data?.[0];
      const imageUrl = image?.b64_json
        ? `data:image/png;base64,${image.b64_json}`
        : image?.url;
      return NextResponse.json({ ok: true, imageUrl, model, platform: "openai" });
    }

    return NextResponse.json({ error: "Unknown test type" }, { status: 400 });
  } catch (error) {
    console.error("POST /api/settings/test error:", error);
    return NextResponse.json({ ok: false, error: String(error) });
  }
}
