import { C, bg, footer, kicker, note, moduleBox } from "./helpers.mjs";

export async function slide06(presentation, ctx) {
  const slide = presentation.slides.add();
  bg(slide, ctx, C.ink);
  kicker(slide, ctx, "Architecture", 56, 48, true);
  ctx.addText(slide, {
    text: "Local-first 架构保持简单，\n但评分边界必须由服务端掌控。",
    x: 56,
    y: 82,
    w: 940,
    h: 108,
    fontSize: 34,
    bold: true,
    color: C.white,
    typeface: ctx.fonts.title,
  });
  note(slide, ctx, "当前技术栈：Next.js 16 App Router、React 19、Prisma 7 + libSQL adapter、SQLite/Turso、Tailwind CSS 4、Gemini/OpenAI/Anthropic helpers。", 58, 208, 980, 44, true);
  moduleBox(slide, ctx, "Client UI", "React pages\nGameNav\nQuest play\nReview cards", 78, 320, 220, 158, C.brass);
  moduleBox(slide, ctx, "Route handlers", "Generate\nSubmit\nExam answer\nParent report", 372, 320, 220, 158, C.lake);
  moduleBox(slide, ctx, "Server truth", "QuestQuestion\nExamQuestion\nCorrectness\nXP / mastery", 666, 320, 220, 158, C.leaf);
  moduleBox(slide, ctx, "AI providers", "Gemini for most flows\nOpenAI / Anthropic helpers\nValidated JSON only", 960, 320, 220, 158, C.plum);
  [300, 594, 888].forEach((x) => ctx.addShape(slide, { x, y: 397, w: 70, h: 3, fill: "#526177" }));
  ctx.addShape(slide, { x: 354, y: 526, w: 534, h: 52, fill: "#223052", line: ctx.line("#526177", 1) });
  ctx.addText(slide, { text: "Trust boundary: submissions carry identity + answer + telemetry; scoring is computed from persisted questions.", x: 380, y: 542, w: 484, h: 20, fontSize: 15, bold: true, color: C.white, align: "center" });
  footer(slide, ctx, 6);
  return slide;
}
