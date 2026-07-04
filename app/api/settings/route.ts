import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ANTHROPIC_TEXT_MODEL, chatAnthropic } from "@/lib/gemini";

const ALLOWED_KEYS = [
  "ai_platform",        // active value is "anthropic"; older provider values are preserved
  "anthropic_api_key",
  "openai_api_key",
  "google_ai_key",
  "anthropic_model",    // e.g. "claude-sonnet-4-5"
  "openai_text_model",  // legacy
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
      if ((row.key.endsWith("_api_key") || row.key === "google_ai_key") && row.value) {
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

    const platform = "anthropic";

    if (type === "text") {
      const key = s.anthropic_api_key || process.env.ANTHROPIC_API_KEY;
      if (!key) return NextResponse.json({ ok: false, error: "No Anthropic API key saved" });

      const model = s.anthropic_model || ANTHROPIC_TEXT_MODEL;
      const response = await chatAnthropic(
        "You are a connection test. Reply with exactly: TEST_OK",
        "Reply with exactly: TEST_OK",
        64,
        model,
        key
      );
      return NextResponse.json({ ok: true, response: response.trim(), model, platform });
    }

    if (type === "image") {
      return NextResponse.json({
        ok: false,
        error: "Image generation is disabled while Anthropic is the active AI platform.",
        platform,
      });
    }

    return NextResponse.json({ error: "Unknown test type" }, { status: 400 });
  } catch (error) {
    console.error("POST /api/settings/test error:", error);
    return NextResponse.json({ ok: false, error: String(error) });
  }
}
