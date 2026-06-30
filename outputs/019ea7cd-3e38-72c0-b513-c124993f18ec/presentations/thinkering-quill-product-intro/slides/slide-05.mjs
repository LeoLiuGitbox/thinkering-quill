import { C, bg, footer, kicker, title, note } from "./helpers.mjs";

export async function slide05(presentation, ctx) {
  const slide = presentation.slides.add();
  bg(slide, ctx);
  kicker(slide, ctx, "Writing Coach");
  title(slide, ctx, "写作不由 AI 一次性打分，而是先训练真实能力。", 56, 84, 840, 100);
  note(slide, ctx, "当前产品方向把 Writing 从完整作文评分，重构为 micro skill drill、guided writing、full task 的分阶段教练系统。", 58, 196, 840, 52);
  const stages = [
    ["Micro-skill drill", "Prompt interpretation\nIdea selection\nShow, not tell", C.plum],
    ["Guided writing", "Structure scaffold\nSpecific detail\nRevision prompt", C.lake],
    ["Full task", "25-min practice\nStaged composition\nReflection signal", C.leaf],
  ];
  stages.forEach((s, i) => {
    const x = 102 + i * 360;
    ctx.addShape(slide, { x, y: 332, w: 268, h: 170, fill: C.white, line: ctx.line(s[2], 2) });
    ctx.addShape(slide, { x, y: 332, w: 268, h: 16, fill: s[2] });
    ctx.addText(slide, { text: s[0], x: x + 24, y: 374, w: 220, h: 28, fontSize: 21, bold: true, color: C.ink });
    ctx.addText(slide, { text: s[1], x: x + 24, y: 424, w: 220, h: 68, fontSize: 16, color: C.muted });
    if (i < 2) ctx.addShape(slide, { x: x + 282, y: 412, w: 56, h: 4, fill: C.line });
  });
  ctx.addShape(slide, { x: 126, y: 556, w: 930, h: 52, fill: C.soft, line: ctx.line("#E0D2C3", 1) });
  ctx.addText(slide, { text: "AI role: scaffolding, examples, feedback wording, revision prompts. Not the default authoritative writing scorer.", x: 154, y: 572, w: 876, h: 22, fontSize: 17, bold: true, color: C.ink, align: "center" });
  footer(slide, ctx, 5);
  return slide;
}
