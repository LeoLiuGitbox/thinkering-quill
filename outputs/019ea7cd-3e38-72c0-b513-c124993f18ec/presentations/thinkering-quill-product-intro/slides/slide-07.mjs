import { C, bg, footer, kicker, title, note } from "./helpers.mjs";

export async function slide07(presentation, ctx) {
  const slide = presentation.slides.add();
  bg(slide, ctx);
  kicker(slide, ctx, "Parent Value");
  title(slide, ctx, "家长看到的不是屏幕时间，而是可解释的学习证据。", 56, 84, 840, 104);
  note(slide, ctx, "产品价值从孩子端的 quest 循环延伸到 parent dashboard：错题、解释、技能进展和复盘都能被家长理解。", 58, 200, 860, 52);
  const metrics = [
    ["Attempt evidence", "student answer / skipped / timing / hints", C.brass],
    ["Review depth", "full question, context, correct answer, explanation", C.lake],
    ["Skill growth", "knowledge mastery, writing progress, subject stats", C.leaf],
    ["Motivation", "XP, rank, badge, artifact, reversible integrity signal", C.plum],
  ];
  metrics.forEach((m, i) => {
    const y = 306 + i * 78;
    ctx.addShape(slide, { x: 92, y, w: 830, h: 54, fill: C.white, line: ctx.line(C.line, 1) });
    ctx.addShape(slide, { x: 92, y, w: 16, h: 54, fill: m[2] });
    ctx.addText(slide, { text: m[0], x: 132, y: y + 14, w: 220, h: 24, fontSize: 19, bold: true, color: C.ink });
    ctx.addText(slide, { text: m[1], x: 382, y: y + 17, w: 500, h: 18, fontSize: 15, color: C.muted });
  });
  ctx.addShape(slide, { x: 988, y: 316, w: 126, h: 252, fill: C.ink });
  ctx.addText(slide, { text: "Outcome", x: 1012, y: 350, w: 78, h: 20, fontSize: 13, bold: true, color: C.brass, align: "center", typeface: ctx.fonts.mono });
  ctx.addText(slide, { text: "更少猜测\n更多复盘\n更清楚的下一步", x: 1011, y: 408, w: 84, h: 96, fontSize: 20, bold: true, color: C.white, align: "center", typeface: ctx.fonts.title });
  footer(slide, ctx, 7);
  return slide;
}
