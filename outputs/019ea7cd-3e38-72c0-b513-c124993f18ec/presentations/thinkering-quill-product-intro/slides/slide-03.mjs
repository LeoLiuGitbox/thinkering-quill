import { C, bg, footer, kicker, title, note, moduleBox } from "./helpers.mjs";

export async function slide03(presentation, ctx) {
  const slide = presentation.slides.add();
  bg(slide, ctx);
  kicker(slide, ctx, "Product System");
  title(slide, ctx, "四个学习区共享同一套进阶、证据和复盘引擎。", 56, 84, 790, 100);
  note(slide, ctx, "客观题保持考试导向；写作转向教练导向。底层学习记录让练习、锦标赛、家长报告和复盘连起来。", 58, 196, 850, 50);
  moduleBox(slide, ctx, "Quest Practice", "数量推理、抽象推理、阅读理解的 targeted drills；每题持久化，提交后由服务端判定正确性。", 62, 302, 278, 132, C.brass);
  moduleBox(slide, ctx, "Writing Coach", "micro skill drill -> guided writing -> full task；AI 用于脚手架、例子、修改提示。", 372, 302, 278, 132, C.plum);
  moduleBox(slide, ctx, "Tournament", "Tower of Ascension 模拟完整 ASET 节奏；考试完成后再开放答案和解释。", 682, 302, 278, 132, C.lake);
  moduleBox(slide, ctx, "Parent Dashboard", "把作答、错题、技能进展、XP、徽章和复盘信息变成家长可理解的证据。", 372, 486, 278, 132, C.leaf);
  ctx.addShape(slide, { x: 1014, y: 302, w: 148, h: 316, fill: C.ink });
  ctx.addText(slide, { text: "Shared engine", x: 1034, y: 334, w: 110, h: 22, fontSize: 13, bold: true, color: C.brass, typeface: ctx.fonts.mono, align: "center" });
  ctx.addText(slide, { text: "Profile\nQuestQuestion\nQuizAttempt\nKnowledgeMastery\nWritingProgress\nIntegrityEvent", x: 1036, y: 384, w: 108, h: 172, fontSize: 16, color: C.white, align: "center" });
  ctx.addShape(slide, { x: 342, y: 362, w: 28, h: 2, fill: C.line });
  ctx.addShape(slide, { x: 652, y: 362, w: 28, h: 2, fill: C.line });
  ctx.addShape(slide, { x: 960, y: 362, w: 54, h: 2, fill: C.line });
  ctx.addShape(slide, { x: 498, y: 434, w: 2, h: 52, fill: C.line });
  footer(slide, ctx, 3);
  return slide;
}
