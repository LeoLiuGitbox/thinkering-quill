import { C, bg, footer, kicker, title, note } from "./helpers.mjs";

export async function slide08(presentation, ctx) {
  const slide = presentation.slides.add();
  bg(slide, ctx, "#FBF8F2");
  kicker(slide, ctx, "Roadmap");
  title(slide, ctx, "下一阶段重点：把学习引擎打磨到可持续使用。", 56, 84, 780, 104);
  note(slide, ctx, "项目已经从泛化的 magical learning world 转向更诚实的定位：客观题精准备考，写作模块做能力教练。", 58, 200, 850, 52);
  const lanes = [
    ["Now", "Harden scoring and review", "Quest submission, exam review, malformed AI output handling", C.brass],
    ["Next", "Complete writing coaching loop", "Skill drills, guided writing, revision signals, progress model", C.plum],
    ["Later", "School-pack learning engine", "K12 schema track, richer parent/tutor reporting, deployment hardening", C.leaf],
  ];
  lanes.forEach((l, i) => {
    const x = 96 + i * 352;
    ctx.addShape(slide, { x, y: 336, w: 270, h: 184, fill: C.white, line: ctx.line(C.line, 1) });
    ctx.addText(slide, { text: l[0], x: x + 24, y: 366, w: 90, h: 20, fontSize: 13, bold: true, color: l[3], typeface: ctx.fonts.mono });
    ctx.addText(slide, { text: l[1], x: x + 24, y: 402, w: 218, h: 42, fontSize: 22, bold: true, color: C.ink, typeface: ctx.fonts.title });
    ctx.addText(slide, { text: l[2], x: x + 24, y: 466, w: 218, h: 42, fontSize: 14, color: C.muted });
    ctx.addShape(slide, { x: x + 24, y: 532, w: 220, h: 6, fill: l[3] });
    if (i < 2) ctx.addShape(slide, { x: x + 278, y: 424, w: 52, h: 3, fill: C.line });
  });
  ctx.addText(slide, { text: "Strategic direction: targeted prep where objective practice and writing coaching reinforce confidence, evidence, and real skill.", x: 130, y: 592, w: 940, h: 26, fontSize: 18, bold: true, color: C.ink, align: "center" });
  footer(slide, ctx, 8);
  return slide;
}
