import OpenAI from "openai";
import * as fs from "fs";
import * as path from "path";

export const OPENAI_TEXT_MODEL = "gpt-5.4-mini";
export const OPENAI_IMAGE_MODEL = "gpt-image-2";

// Lazy singleton — only instantiated when actually called, so missing key
// during build-time static analysis doesn't crash the build.
let _openai: OpenAI | null = null;
function getClient(): OpenAI {
  if (!_openai) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("OPENAI_API_KEY is not set");
    _openai = new OpenAI({ apiKey });
  }
  return _openai;
}

/**
 * Generate text using the current OpenAI text model.
 */
export async function chatOpenAI(
  systemPrompt: string,
  userMessage: string,
  maxTokens = 512
): Promise<string> {
  const response = await getClient().responses.create({
    model: OPENAI_TEXT_MODEL,
    instructions: systemPrompt,
    input: userMessage,
    max_output_tokens: maxTokens,
  });
  return response.output_text.trim();
}

/**
 * Generate an image from a description and save it locally.
 * Returns the relative URL path (e.g. /writing-images/abc123.png).
 */
export async function generateSceneImage(
  description: string,
  sessionId: string
): Promise<string> {
  // Keep images simple and abstract — evoke a mood or single object only.
  // Complex scenes give too many writing hints and constrain the child's imagination.
  const response = await getClient().images.generate({
    model: OPENAI_IMAGE_MODEL,
    prompt: `Children's storybook illustration. Painterly, magical, richly coloured. No text, no words, no letters. No human faces, no people. Evocative scene with atmosphere and colour: ${description}`,
    n: 1,
    size: "1024x1024",
    quality: "medium",
    output_format: "png",
  });

  const image = (response.data ?? [])[0];
  if (!image?.b64_json && !image?.url) {
    throw new Error(`No image data returned from ${OPENAI_IMAGE_MODEL}`);
  }

  // Save image locally so generated writing prompts remain available later.
  const publicDir = path.join(process.cwd(), "public", "writing-images");
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  const filename = `${sessionId}.png`;
  const filePath = path.join(publicDir, filename);

  if (image.b64_json) {
    fs.writeFileSync(filePath, Buffer.from(image.b64_json, "base64"));
  } else if (image.url) {
    const imageResponse = await fetch(image.url);
    const buffer = await imageResponse.arrayBuffer();
    fs.writeFileSync(filePath, Buffer.from(buffer));
  }

  // Use the API route, not /writing-images/, because Next.js production
  // only serves files that existed in public/ at build time.
  return `/api/writing-image/${filename}`;
}
