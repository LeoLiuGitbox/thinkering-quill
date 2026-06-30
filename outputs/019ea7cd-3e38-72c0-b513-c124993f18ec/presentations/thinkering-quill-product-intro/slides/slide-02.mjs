import { C, bg, footer, kicker, title, note, line } from "./helpers.mjs";

export async function slide02(presentation, ctx) {
  const slide = presentation.slides.add();
  bg(slide, ctx);
  kicker(slide, ctx, "Market Need");
  title(slide, ctx, "备考难点不只是题量，而是节奏、反馈和信心。", 56, 84, 780, 104);
  note(slide, ctx, "ASET 覆盖阅读、写作、数量推理、抽象推理；尤其抽象推理节奏约 34 秒/题，写作则更依赖过程训练。", 58, 205, 820, 54);
  const rows = [
    ["Reading Comprehension", "35 MCQ", "35 min", "~60 sec/q", C.lake],
    ["Writing", "1 task", "25 min", "open response", C.plum],
    ["Quantitative Reasoning", "35 MCQ", "35 min", "~60 sec/q", C.brass],
    ["Abstract Reasoning", "35 MCQ", "20 min", "~34 sec/q", C.leaf],
  ];
  ctx.addShape(slide, { x: 72, y: 304, w: 740, h: 256, fill: C.white, line: ctx.line(C.line, 1) });
  ["Section", "Volume", "Time", "Pace"].forEach((h, i) => ctx.addText(slide, { text: h, x: [98, 408, 548, 672][i], y: 326, w: 130, h: 18, fontSize: 12, bold: true, color: C.muted, typeface: ctx.fonts.mono }));
  rows.forEach((r, i) => {
    const y = 366 + i * 44;
    line(slide, ctx, 98, y - 14, 662, 1, "#EFE4D5");
    ctx.addShape(slide, { x: 98, y: y - 5, w: 10, h: 10, fill: r[4] });
    ctx.addText(slide, { text: r[0], x: 120, y: y - 12, w: 250, h: 24, fontSize: 16, bold: true, color: C.ink });
    ctx.addText(slide, { text: r[1], x: 408, y: y - 11, w: 92, h: 20, fontSize: 15, color: C.ink });
    ctx.addText(slide, { text: r[2], x: 548, y: y - 11, w: 92, h: 20, fontSize: 15, color: C.ink });
    ctx.addText(slide, { text: r[3], x: 672, y: y - 11, w: 104, h: 20, fontSize: 15, color: C.ink });
  });
  ctx.addShape(slide, { x: 884, y: 314, w: 300, h: 214, fill: C.ink });
  ctx.addText(slide, { text: "Product implication", x: 912, y: 346, w: 230, h: 18, fontSize: 13, bold: true, color: C.brass, typeface: ctx.fonts.mono });
  ctx.addText(slide, { text: "题库只是入口；真正的产品价值来自每次作答后的诊断、复盘和下一步训练。", x: 912, y: 390, w: 230, h: 90, fontSize: 23, bold: true, color: C.white, typeface: ctx.fonts.title });
  footer(slide, ctx, 2);
  return slide;
}
