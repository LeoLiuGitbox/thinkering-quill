import { C, bg, footer, kicker, title, note } from "./helpers.mjs";

export async function slide04(presentation, ctx) {
  const slide = presentation.slides.add();
  bg(slide, ctx, "#FBF8F2");
  kicker(slide, ctx, "Learner Journey");
  title(slide, ctx, "每次 session 都要把错误变成下一次训练的入口。", 56, 84, 820, 100);
  note(slide, ctx, "复盘页不是答案表，而是学习表面：完整题目、上下文、学生答案、正确答案、解释和知识点信号。", 58, 196, 840, 52);
  const steps = [
    ["1", "Choose region", "Forest, Clocktower, Lake, Workshop"],
    ["2", "Generate quest", "Persisted question snapshot"],
    ["3", "Answer with telemetry", "Answer, timing, hint use"],
    ["4", "Server-owned scoring", "Correctness, XP, mastery"],
    ["5", "Review missed items", "Context, explanation, next skill"],
  ];
  steps.forEach((s, i) => {
    const x = 78 + i * 226;
    ctx.addShape(slide, { x, y: 328, w: 176, h: 156, fill: C.white, line: ctx.line(C.line, 1) });
    ctx.addShape(slide, { x: x + 16, y: 350, w: 38, h: 38, fill: [C.brass, C.leaf, C.lake, C.plum, C.ink][i] });
    ctx.addText(slide, { text: s[0], x: x + 16, y: 358, w: 38, h: 22, fontSize: 18, bold: true, color: C.white, align: "center" });
    ctx.addText(slide, { text: s[1], x: x + 16, y: 408, w: 138, h: 28, fontSize: 18, bold: true, color: C.ink });
    ctx.addText(slide, { text: s[2], x: x + 16, y: 446, w: 138, h: 44, fontSize: 13, color: C.muted });
    if (i < steps.length - 1) ctx.addShape(slide, { x: x + 180, y: 402, w: 42, h: 3, fill: C.line });
  });
  ctx.addShape(slide, { x: 226, y: 548, w: 820, h: 44, fill: C.ink });
  ctx.addText(slide, { text: "Mastery loop: known territory builds confidence; new ground creates growth.", x: 256, y: 560, w: 760, h: 22, fontSize: 18, bold: true, color: C.white, align: "center" });
  footer(slide, ctx, 4);
  return slide;
}
