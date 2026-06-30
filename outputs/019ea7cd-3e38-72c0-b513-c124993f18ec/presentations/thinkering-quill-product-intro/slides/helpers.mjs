export const C = {
  paper: "#F6F1E7",
  ink: "#14213D",
  muted: "#675C51",
  line: "#D7C9B8",
  brass: "#C68642",
  leaf: "#2F7D62",
  lake: "#2E6F95",
  plum: "#6D4C7D",
  soft: "#EFE4D5",
  white: "#FFFFFF",
  shadow: "#2B2118",
};

export function bg(slide, ctx, color = C.paper) {
  ctx.addShape(slide, { x: 0, y: 0, w: ctx.W, h: ctx.H, fill: color });
}

export function footer(slide, ctx, n) {
  ctx.addText(slide, {
    text: `Thinkering Quill product intro / ${String(n).padStart(2, "0")}`,
    x: 56,
    y: 682,
    w: 520,
    h: 18,
    fontSize: 10,
    color: "#8B7E70",
  });
}

export function kicker(slide, ctx, text, x = 56, y = 48, dark = false) {
  ctx.addShape(slide, { x, y: y + 4, w: 34, h: 3, fill: C.brass });
  ctx.addText(slide, {
    text: text.toUpperCase(),
    x: x + 46,
    y,
    w: 360,
    h: 18,
    fontSize: 12,
    bold: true,
    color: dark ? "#E8D5BD" : C.brass,
    typeface: ctx.fonts.mono,
  });
}

export function title(slide, ctx, text, x = 56, y = 86, w = 720, h = 112, dark = false) {
  ctx.addText(slide, {
    text,
    x,
    y,
    w,
    h,
    fontSize: 43,
    bold: true,
    color: dark ? C.white : C.ink,
    typeface: ctx.fonts.title,
  });
}

export function note(slide, ctx, text, x, y, w, h, dark = false) {
  ctx.addText(slide, {
    text,
    x,
    y,
    w,
    h,
    fontSize: 18,
    color: dark ? "#E6DED2" : C.muted,
    insets: { left: 0, right: 0, top: 0, bottom: 0 },
  });
}

export function pill(slide, ctx, text, x, y, w, color = C.ink) {
  ctx.addShape(slide, {
    x,
    y,
    w,
    h: 34,
    fill: color,
    line: ctx.line("#00000000", 0),
  });
  ctx.addText(slide, {
    text,
    x: x + 12,
    y: y + 7,
    w: w - 24,
    h: 20,
    fontSize: 13,
    bold: true,
    color: C.white,
    align: "center",
    valign: "middle",
    typeface: ctx.fonts.mono,
  });
}

export function moduleBox(slide, ctx, label, sub, x, y, w, h, color) {
  ctx.addShape(slide, {
    x,
    y,
    w,
    h,
    fill: C.white,
    line: ctx.line(color, 2),
  });
  ctx.addShape(slide, { x, y, w: 8, h, fill: color });
  ctx.addText(slide, {
    text: label,
    x: x + 24,
    y: y + 20,
    w: w - 42,
    h: 28,
    fontSize: 20,
    bold: true,
    color: C.ink,
  });
  ctx.addText(slide, {
    text: sub,
    x: x + 24,
    y: y + 54,
    w: w - 42,
    h: h - 62,
    fontSize: 14,
    color: C.muted,
  });
}

export function line(slide, ctx, x, y, w, h = 2, color = C.line) {
  ctx.addShape(slide, { x, y, w, h, fill: color });
}
