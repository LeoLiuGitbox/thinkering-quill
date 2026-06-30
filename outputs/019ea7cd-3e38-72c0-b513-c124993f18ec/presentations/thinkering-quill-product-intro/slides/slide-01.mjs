import { C, bg, footer, kicker, note, pill } from "./helpers.mjs";

export async function slide01(presentation, ctx) {
  const slide = presentation.slides.add();
  bg(slide, ctx, C.ink);
  kicker(slide, ctx, "Product Introduction", 58, 52, true);
  ctx.addText(slide, {
    text: "Thinkering Quill",
    x: 58,
    y: 112,
    w: 760,
    h: 70,
    fontSize: 58,
    bold: true,
    color: C.white,
    typeface: ctx.fonts.title,
  });
  ctx.addText(slide, {
    text: "把 WA GATE / ASET 备考做成一套可追踪、可复盘、可成长的学习旅程。",
    x: 60,
    y: 202,
    w: 710,
    h: 86,
    fontSize: 27,
    color: "#E6DED2",
  });
  note(slide, ctx, "定位：面向 7-12 岁儿童，MVP 聚焦 Year 5 WA GATE selective entry preparation。", 62, 316, 620, 58, true);
  const modules = [
    ["Quantitative", C.brass],
    ["Abstract", C.leaf],
    ["Reading", C.lake],
    ["Writing Coach", C.plum],
  ];
  modules.forEach(([m, c], i) => pill(slide, ctx, m, 64 + i * 178, 410, 150, c));
  ctx.addShape(slide, { x: 830, y: 86, w: 328, h: 520, fill: "#1E2C4F", line: ctx.line("#526177", 1) });
  ctx.addText(slide, { text: "Core promise", x: 860, y: 126, w: 240, h: 24, fontSize: 15, color: C.brass, bold: true, typeface: ctx.fonts.mono });
  ctx.addText(slide, { text: "考试练习不是刷题终点，而是形成能力、证据和信心的过程。", x: 858, y: 176, w: 252, h: 150, fontSize: 28, bold: true, color: C.white, typeface: ctx.fonts.title });
  ctx.addShape(slide, { x: 858, y: 388, w: 252, h: 2, fill: "#526177" });
  ctx.addText(slide, { text: "Exam-aligned practice\nCoaching-oriented writing\nServer-owned scoring\nParent-visible evidence", x: 858, y: 418, w: 250, h: 118, fontSize: 18, color: "#E6DED2" });
  footer(slide, ctx, 1);
  return slide;
}
