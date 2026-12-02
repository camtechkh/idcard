// The 10 ready-made card designs ("ម៉ូត 01–10"), each in landscape and portrait,
// front and back. Odd styles are Khmer, even styles English – every text uses
// {{fields}}, so company and employee data fill in automatically.
import {
  areaBottom,
  areaLeft,
  areaRight,
  areaTop,
  Builder,
  contact,
  COPY,
  datesAndSignature,
  header,
  infoRows,
  nameBlock,
  poly,
  starPts,
  terms,
  type Lang,
} from "./kit";
import { mmToPx, type CardDesign, type CardSide } from "./types";
import { applyLayout, type DataLayout } from "./layouts";

export type Orientation = "landscape" | "portrait";

const LW = mmToPx(85.6); // 1011
const LH = mmToPx(54); // 638
const PW = LH;
const PH = LW;

function card(o: Orientation, front: CardSide, back: CardSide): CardDesign {
  return { version: 1, width: o === "landscape" ? LW : PW, height: o === "landscape" ? LH : PH, front, back };
}
const B = (o: Orientation, lang: Lang) => (o === "landscape" ? new Builder(LW, LH, lang) : new Builder(PW, PH, lang));

function corners(b: Builder, color: string, s: number) {
  const { W, H } = b;
  b.path(poly([[0, 0], [s, 0], [0, s]]), color, { n: "Corner" });
  b.path(poly([[W, 0], [W - s, 0], [W, s]]), color, { n: "Corner" });
  b.path(poly([[0, H], [s, H], [0, H - s]]), color, { n: "Corner" });
  b.path(poly([[W, H], [W - s, H], [W, H - s]]), color, { n: "Corner" });
}

// ───────────────────────── 01 · Red & charcoal (KH) ─────────────────────────
function s01(o: Orientation): CardDesign {
  const red = "#e2203d", red2 = "#a8122a", dark = "#25252d";
  const f = B(o, "km");
  const k = B(o, "km");
  if (o === "landscape") {
    f.path(areaTop(LW, [[0, 200], [420, 150], [700, 190], [1011, 120]]), dark);
    f.path(areaLeft(LH, [[505, 0], [458, 112], [362, 252], [334, 422], [402, 638]]), red2);
    f.path(areaLeft(LH, [[472, 0], [422, 122], [322, 262], [296, 422], [362, 638]]), red);
    header(f, 520, 30, { badge: "#fff", mark: red, color: "#fff", tagColor: "#cfcfd6", size: 64, w: 420 });
    f.image(65, 140, 270, 270, "photo", { shape: "circle", stroke: "#fff", sw: 14 });
    f.barcode(60, 500, 290, 90, { box: "#fff" });
    const y = nameBlock(f, 440, 190, 530, { nameColor: red, posColor: dark, deco: { kind: "line", color: dark } });
    infoRows(f, 480, y + 10, { labelColor: red, valueColor: dark, w: 500 });

    k.path(areaTop(LW, [[0, 140], [330, 165], [650, 100], [1011, 135]]), dark);
    k.path(areaTop(LW, [[0, 115], [330, 140], [650, 75], [1011, 105]]), red);
    header(k, 40, 22, { badge: "#fff", mark: red, color: "#fff", tagColor: "#ffe1e6", size: 58 });
    terms(k, 60, 170, 520, { titleColor: red, textColor: dark, marker: "dot", markerColor: red });
    datesAndSignature(k, 610, 190, 360, { labelColor: red, valueColor: dark, lineColor: dark });
    k.path(areaBottom(LW, LH, [[0, 555], [500, 540], [1011, 560]]), dark);
    k.path(poly([[0, 545], [290, 545], [230, 638], [0, 638]]), red);
    contact(k, 300, 562, 680, "#fff");
  } else {
    f.path(areaTop(PW, [[0, 470], [220, 400], [420, 300], [638, 270]]), red2);
    f.path(areaTop(PW, [[0, 448], [220, 378], [420, 278], [638, 248]]), red);
    f.path(areaTop(PW, [[0, 300], [260, 215], [638, 70]]), dark);
    f.path(areaRight(PW, PH, [[638, 830], [560, 935], [330, 1011]]), dark);
    header(f, 40, 36, { badge: "#fff", mark: red, color: "#fff", tagColor: "#cfcfd6", size: 60, w: 470 });
    f.image(174, 150, 290, 290, "photo", { shape: "circle", stroke: "#fff", sw: 14 });
    const y = nameBlock(f, 40, 470, 558, { nameColor: red, posColor: dark, deco: { kind: "line", color: dark } });
    infoRows(f, 90, y + 6, { labelColor: red, valueColor: dark, w: 480 });
    f.barcode(139, 850, 360, 90, { box: "#fff" });

    k.path(areaTop(PW, [[0, 200], [300, 150], [638, 95]]), dark);
    k.path(areaTop(PW, [[0, 175], [300, 125], [638, 70]]), red);
    header(k, 40, 25, { badge: "#fff", mark: red, color: "#fff", tagColor: "#ffe1e6", size: 56, w: 480 });
    terms(k, 60, 230, 520, { titleColor: red, textColor: dark, marker: "dot", markerColor: red });
    datesAndSignature(k, 150, 590, 420, { labelColor: red, valueColor: dark, lineColor: dark });
    k.path(areaBottom(PW, PH, [[0, 900], [320, 880], [638, 905]]), dark);
    k.path(poly([[0, 890], [170, 890], [120, 1011], [0, 1011]]), red);
    contact(k, 150, 918, 470, "#fff", { size: 18 });
  }
  return card(o, f.side("#ffffff"), k.side("#ffffff"));
}

// ───────────────────────── 02 · Corporate blue (EN) ─────────────────────────
function s02(o: Orientation): CardDesign {
  const blue = "#1a62c4", blue2 = "#2f8ae8", navy = "#1f2a44", soft = "#dbe5f3";
  const f = B(o, "en");
  const k = B(o, "en");
  if (o === "landscape") {
    f.path(areaTop(LW, [[0, 205], [300, 165], [620, 110], [1011, 125]]), "#ffffff");
    f.path(areaTop(LW, [[0, 190], [300, 150], [620, 95], [1011, 110]]), blue, { gradient: blue2 });
    header(f, 40, 28, { badge: "#fff", mark: blue, color: "#fff", tagColor: "#dbeafe", size: 62 });
    f.ellipse(40, 110, 300, 300, "#e2e8f0");
    f.image(55, 125, 270, 270, "photo", { shape: "circle", stroke: "#fff", sw: 10 });
    f.barcode(55, 500, 280, 85, { box: "#fff" });
    const y = nameBlock(f, 420, 175, 560, { nameColor: navy, posColor: blue });
    infoRows(f, 470, y + 10, { labelColor: navy, valueColor: "#4b5563", w: 520 });
    f.rect(0, 618, LW, 20, blue, { gradient: blue2, locked: true });

    terms(k, 70, 40, 520, { titleColor: blue, textColor: "#374151", marker: "square", markerColor: blue });
    datesAndSignature(k, 610, 50, 360, { labelColor: blue, valueColor: navy, lineColor: navy });
    k.path(areaBottom(LW, LH, [[0, 420], [350, 390], [700, 440], [1011, 400]]), soft);
    k.path(areaBottom(LW, LH, [[0, 445], [350, 415], [700, 465], [1011, 425]]), blue, { gradient: blue2 });
    header(k, 40, 505, { badge: "#fff", mark: blue, color: "#fff", tagColor: "#dbeafe", size: 58, w: 400 });
    contact(k, 500, 525, 470, "#fff", { align: "right", size: 18 });
  } else {
    f.path(areaTop(PW, [[0, 330], [320, 270], [638, 215]]), "#ffffff");
    f.path(areaTop(PW, [[0, 310], [320, 250], [638, 195]]), blue, { gradient: blue2 });
    header(f, 40, 35, { badge: "#fff", mark: blue, color: "#fff", tagColor: "#dbeafe", size: 58, w: 500 });
    f.ellipse(169, 140, 300, 300, "#e2e8f0");
    f.image(184, 155, 270, 270, "photo", { shape: "circle", stroke: "#fff", sw: 10 });
    const y = nameBlock(f, 40, 465, 558, { nameColor: navy, posColor: blue });
    infoRows(f, 70, y + 10, { labelColor: navy, valueColor: "#4b5563", w: 520 });
    f.barcode(129, 830, 380, 95, { box: "#fff" });
    f.rect(0, 991, PW, 20, blue, { gradient: blue2, locked: true });

    terms(k, 50, 40, 540, { titleColor: blue, textColor: "#374151", marker: "square", markerColor: blue });
    datesAndSignature(k, 110, 370, 420, { labelColor: blue, valueColor: navy, lineColor: navy });
    k.path(areaBottom(PW, PH, [[0, 700], [320, 660], [638, 690]]), soft);
    k.path(areaBottom(PW, PH, [[0, 725], [320, 685], [638, 715]]), blue, { gradient: blue2 });
    header(k, 0, 738, { align: "center", w: PW, badge: "#fff", mark: blue, color: "#fff", tagColor: "#dbeafe", size: 56 });
    contact(k, 40, 900, 558, "#fff", { size: 18 });
  }
  return card(o, f.side("#f3f5f9"), k.side("#f8fafc"));
}

// ───────────────────────── 03 · Green & lime (KH) ─────────────────────────
function s03(o: Orientation): CardDesign {
  const green = "#137a3e", light = "#22a05a", lime = "#8cc63f", text = "#1f2937";
  const f = B(o, "km");
  const k = B(o, "km");
  if (o === "landscape") {
    f.path(areaTop(LW, [[0, 175], [350, 140], [700, 175], [1011, 130]]), lime);
    f.path(areaTop(LW, [[0, 150], [350, 115], [700, 150], [1011, 105]]), green);
    f.path(poly([[740, 112], [850, 8], [960, 112]]), light, { n: "Triangle" });
    header(f, 40, 25, { badge: "#fff", mark: green, color: "#fff", tagColor: "#d1fae5", size: 62 });
    f.image(55, 190, 250, 270, "photo", { r: 28, stroke: lime, sw: 12 });
    f.barcode(50, 495, 265, 85, { box: "#fff" });
    const y = nameBlock(f, 360, 195, 600, { nameColor: green, posColor: "#374151", deco: { kind: "bar", color: lime } });
    infoRows(f, 410, y + 6, { labelColor: green, valueColor: text, w: 520 });
    f.path(areaBottom(LW, LH, [[0, 595], [400, 612], [1011, 588]]), lime);
    f.path(areaBottom(LW, LH, [[0, 616], [400, 628], [1011, 610]]), green);

    k.path(areaTop(LW, [[0, 125], [400, 100], [1011, 135]]), lime);
    k.path(areaTop(LW, [[0, 100], [400, 75], [1011, 110]]), green);
    header(k, 40, 15, { badge: "#fff", mark: green, color: "#fff", tagColor: "#d1fae5", size: 56 });
    terms(k, 60, 150, 520, { titleColor: green, textColor: text, marker: "diamond", markerColor: green });
    datesAndSignature(k, 610, 170, 360, { labelColor: green, valueColor: text, lineColor: text });
    k.path(areaBottom(LW, LH, [[0, 530], [500, 555], [1011, 525]]), lime);
    k.path(areaBottom(LW, LH, [[0, 550], [500, 575], [1011, 545]]), green);
    contact(k, 0, 568, LW, "#fff");
  } else {
    f.path(areaTop(PW, [[0, 330], [638, 180]]), lime);
    f.path(areaTop(PW, [[0, 300], [638, 150]]), green);
    f.path(poly([[430, 150], [545, 25], [638, 120], [638, 150]]), light, { n: "Triangle" });
    header(f, 40, 30, { badge: "#fff", mark: green, color: "#fff", tagColor: "#d1fae5", size: 58, w: 420 });
    f.image(174, 170, 290, 300, "photo", { r: 30, stroke: lime, sw: 12 });
    const y = nameBlock(f, 40, 492, 558, { nameColor: green, posColor: "#374151", deco: { kind: "bar", color: lime } });
    infoRows(f, 90, y + 6, { labelColor: green, valueColor: text, w: 500 });
    f.barcode(129, 865, 380, 85, { box: "#fff" });
    f.path(poly([[0, 958], [638, 992], [638, 1011], [0, 1011]]), lime);
    f.path(poly([[0, 975], [420, 1011], [0, 1011]]), green);

    k.path(areaTop(PW, [[0, 215], [638, 95]]), lime);
    k.path(areaTop(PW, [[0, 190], [638, 70]]), green);
    header(k, 40, 20, { badge: "#fff", mark: green, color: "#fff", tagColor: "#d1fae5", size: 54, w: 480 });
    terms(k, 50, 250, 540, { titleColor: green, textColor: text, marker: "diamond", markerColor: green });
    datesAndSignature(k, 110, 600, 420, { labelColor: green, valueColor: text, lineColor: text });
    k.path(areaBottom(PW, PH, [[0, 870], [638, 845]]), lime);
    k.path(areaBottom(PW, PH, [[0, 890], [638, 865]]), green);
    contact(k, 30, 910, 578, "#fff");
  }
  return card(o, f.side("#ffffff"), k.side("#ffffff"));
}

// ───────────────────────── 04 · Navy & gold (KH) ─────────────────────────
function s04(o: Orientation): CardDesign {
  const navy = "#18284f", gold = "#d4a739";
  const f = B(o, "km");
  const k = B(o, "km");
  for (const b of [f, k]) {
    b.rect(16, 16, b.W - 32, b.H - 32, "transparent", { stroke: gold, sw: 3, n: "Frame", locked: true });
    corners(b, gold, o === "landscape" ? 95 : 85);
  }
  if (o === "landscape") {
    header(f, 360, 30, { badge: gold, mark: navy, color: "#fff", tagColor: "#cbd5e1", size: 60, w: 520 });
    f.ellipse(46, 116, 308, 308, "transparent", { stroke: gold, sw: 3 });
    f.image(60, 130, 280, 280, "photo", { shape: "circle", stroke: gold, sw: 12 });
    f.barcode(70, 495, 260, 85, { box: "#fff" });
    const y = nameBlock(f, 400, 170, 570, { nameColor: gold, posColor: "#fff", deco: { kind: "dline", color: gold } });
    infoRows(f, 440, y + 8, { labelColor: gold, valueColor: "#fff", w: 520 });

    terms(k, 70, 40, 520, { titleColor: gold, textColor: "#fff", marker: "diamond", markerColor: gold });
    datesAndSignature(k, 610, 60, 360, { labelColor: gold, valueColor: "#fff", lineColor: gold });
    k.line(60, 445, 951, 445, gold, 2);
    header(k, 70, 470, { badge: gold, mark: navy, color: "#fff", tagColor: "#cbd5e1", size: 60, w: 400 });
    contact(k, 520, 490, 440, "#fff", { align: "right" });
  } else {
    header(f, 0, 40, { align: "center", w: PW, badge: gold, mark: navy, color: "#fff", tagColor: "#cbd5e1", size: 56 });
    f.ellipse(167, 203, 304, 304, "transparent", { stroke: gold, sw: 3 });
    f.image(179, 215, 280, 280, "photo", { shape: "circle", stroke: gold, sw: 12 });
    const y = nameBlock(f, 40, 520, 558, { nameColor: gold, posColor: "#fff", deco: { kind: "dline", color: gold } });
    infoRows(f, 90, y + 8, { labelColor: gold, valueColor: "#fff", w: 500 });
    f.barcode(129, 885, 380, 80, { box: "#fff" });

    terms(k, 60, 60, 520, { titleColor: gold, textColor: "#fff", marker: "diamond", markerColor: gold });
    datesAndSignature(k, 110, 420, 420, { labelColor: gold, valueColor: "#fff", lineColor: gold });
    k.line(60, 690, 578, 690, gold, 2);
    header(k, 0, 715, { align: "center", w: PW, badge: gold, mark: navy, color: "#fff", tagColor: "#cbd5e1", size: 52 });
    contact(k, 60, 880, 518, "#fff");
  }
  return card(o, f.side(navy), k.side(navy));
}

// ───────────────────────── 05 · Orange & charcoal (EN) ─────────────────────────
function s05(o: Orientation): CardDesign {
  const dark = "#23262c", orange = "#f26b0f", orange2 = "#ffa133", text = "#374151";
  const f = B(o, "en");
  const k = B(o, "en");
  if (o === "landscape") {
    f.path(areaTop(LW, [[0, 188], [300, 168], [650, 198], [1011, 162]]), orange2, { gradient: orange });
    f.path(areaTop(LW, [[0, 160], [300, 140], [650, 170], [1011, 135]]), dark);
    header(f, 40, 28, { badge: orange, mark: "#fff", color: "#fff", tagColor: "#d1d5db", size: 62 });
    f.image(45, 205, 290, 255, "photo", { shape: "hexagon", stroke: orange, sw: 12 });
    f.barcode(55, 500, 270, 85, { box: "#fff" });
    const y = nameBlock(f, 380, 215, 600, { nameColor: dark, posColor: orange });
    infoRows(f, 430, y + 10, { labelColor: orange, valueColor: text, w: 540 });
    f.rect(0, 618, 320, 20, orange, { locked: true });
    f.rect(320, 618, LW - 320, 20, dark, { locked: true });

    k.path(areaTop(LW, [[0, 122], [350, 137], [700, 107], [1011, 127]]), orange2, { gradient: orange });
    k.path(areaTop(LW, [[0, 95], [350, 110], [700, 80], [1011, 100]]), dark);
    header(k, 40, 14, { badge: orange, mark: "#fff", color: "#fff", tagColor: "#d1d5db", size: 56 });
    terms(k, 70, 155, 520, { titleColor: dark, textColor: text, marker: "chevron", markerColor: orange });
    datesAndSignature(k, 610, 170, 360, { labelColor: orange, valueColor: dark, lineColor: dark });
    k.path(areaBottom(LW, LH, [[0, 540], [500, 525], [1011, 545]]), orange2, { gradient: orange });
    k.path(areaBottom(LW, LH, [[0, 560], [500, 545], [1011, 565]]), dark);
    contact(k, 0, 572, LW, "#fff");
  } else {
    f.path(poly([[0, 330], [319, 470], [638, 330], [638, 375], [319, 515], [0, 375]]), orange, { gradient: orange2 });
    f.path(poly([[0, 392], [319, 532], [638, 392], [638, 404], [319, 544], [0, 404]]), dark);
    f.path(poly([[0, 0], [638, 0], [638, 330], [319, 470], [0, 330]]), dark);
    header(f, 40, 35, { badge: orange, mark: "#fff", color: "#fff", tagColor: "#d1d5db", size: 58, w: 500 });
    f.image(169, 160, 300, 270, "photo", { shape: "hexagon", stroke: orange, sw: 12 });
    const y = nameBlock(f, 40, 565, 558, { nameColor: dark, posColor: orange });
    infoRows(f, 80, y + 6, { labelColor: orange, valueColor: text, w: 520 });
    f.barcode(129, 895, 380, 80, { box: "#fff" });
    f.rect(0, 991, 320, 20, orange, { locked: true });
    f.rect(320, 991, 318, 20, dark, { locked: true });

    k.path(poly([[0, 140], [319, 240], [638, 140], [638, 180], [319, 280], [0, 180]]), orange, { gradient: orange2 });
    k.path(poly([[0, 0], [638, 0], [638, 140], [319, 240], [0, 140]]), dark);
    header(k, 40, 30, { badge: orange, mark: "#fff", color: "#fff", tagColor: "#d1d5db", size: 54, w: 500 });
    terms(k, 50, 305, 540, { titleColor: dark, textColor: text, marker: "chevron", markerColor: orange });
    datesAndSignature(k, 110, 625, 420, { labelColor: orange, valueColor: dark, lineColor: dark });
    k.rect(0, 885, PW, 20, orange, { locked: true });
    k.rect(0, 905, PW, 106, dark, { locked: true });
    contact(k, 30, 925, 578, "#fff");
  }
  return card(o, f.side("#ffffff"), k.side("#ffffff"));
}

// ───────────────────────── 06 · Purple & pink (EN) ─────────────────────────
function s06(o: Orientation): CardDesign {
  const purple = "#4c1d95", violet = "#9333ea", pink = "#ec4899", lav = "#f3effa", text = "#374151";
  const f = B(o, "en");
  const k = B(o, "en");
  if (o === "landscape") {
    f.path(areaTop(LW, [[0, 185], [350, 150], [700, 190], [1011, 140]]), pink);
    f.path(areaTop(LW, [[0, 165], [350, 130], [700, 170], [1011, 120]]), purple, { gradient: violet });
    f.ellipse(820, 12, 90, 90, "#ffffff", { opacity: 0.14 });
    header(f, 40, 25, { badge: "#fff", mark: pink, color: "#fff", tagColor: "#ede9fe", size: 62 });
    f.ellipse(40, 190, 290, 290, "transparent", { stroke: pink, sw: 10 });
    f.image(58, 208, 254, 254, "photo", { shape: "circle" });
    f.barcode(50, 505, 280, 82, { box: "#fff" });
    const y = nameBlock(f, 380, 185, 600, { nameColor: purple, posColor: pink });
    f.tag("rows", () => f.rect(400, y + 8, 570, 205, lav, { r: 18, n: "Info box", locked: true }));
    infoRows(f, 430, y + 20, { labelColor: purple, valueColor: text, w: 520 });
    f.path(areaBottom(LW, LH, [[0, 600], [400, 620], [1011, 595]]), pink);
    f.path(areaBottom(LW, LH, [[0, 615], [400, 632], [1011, 610]]), purple, { gradient: violet });

    k.path(areaTop(LW, [[0, 120], [400, 95], [800, 125], [1011, 100]]), pink);
    k.path(areaTop(LW, [[0, 100], [400, 75], [800, 105], [1011, 80]]), purple, { gradient: violet });
    k.ellipse(905, 30, 36, 36, pink);
    header(k, 40, 12, { badge: "#fff", mark: pink, color: "#fff", tagColor: "#ede9fe", size: 54 });
    terms(k, 70, 150, 520, { titleColor: purple, textColor: text, marker: "dot", markerColor: pink });
    datesAndSignature(k, 610, 165, 360, { labelColor: purple, valueColor: text, lineColor: purple });
    k.path(areaBottom(LW, LH, [[0, 535], [500, 560], [1011, 530]]), pink);
    k.path(areaBottom(LW, LH, [[0, 555], [500, 580], [1011, 550]]), purple, { gradient: violet });
    contact(k, 0, 577, LW, "#fff");
  } else {
    f.path(areaTop(PW, [[0, 440], [320, 380], [638, 430]]), pink);
    f.path(areaTop(PW, [[0, 415], [320, 355], [638, 405]]), purple, { gradient: violet, angle: 90 });
    f.ellipse(520, 60, 90, 90, "#ffffff", { opacity: 0.14 });
    f.ellipse(36, 320, 44, 44, "#ffffff", { opacity: 0.18 });
    header(f, 40, 35, { badge: "#fff", mark: pink, color: "#fff", tagColor: "#ede9fe", size: 58, w: 470 });
    f.ellipse(164, 185, 310, 310, "#ffffff", { stroke: pink, sw: 10 });
    f.image(182, 203, 274, 274, "photo", { shape: "circle" });
    const y = nameBlock(f, 40, 520, 558, { nameColor: purple, posColor: pink });
    f.tag("rows", () => f.rect(60, y + 6, 518, 200, lav, { r: 18, n: "Info box", locked: true }));
    infoRows(f, 85, y + 18, { labelColor: purple, valueColor: text, w: 480 });
    f.barcode(129, 885, 380, 80, { box: "#fff" });
    f.path(areaBottom(PW, PH, [[0, 985], [320, 995], [638, 975]]), purple, { gradient: violet });

    k.path(areaTop(PW, [[0, 170], [320, 120], [638, 150]]), pink);
    k.path(areaTop(PW, [[0, 150], [320, 100], [638, 130]]), purple, { gradient: violet });
    k.ellipse(555, 160, 44, 44, pink);
    k.ellipse(600, 215, 16, 16, violet);
    header(k, 40, 22, { badge: "#fff", mark: pink, color: "#fff", tagColor: "#ede9fe", size: 52, w: 480 });
    terms(k, 50, 235, 540, { titleColor: purple, textColor: text, marker: "dot", markerColor: pink });
    datesAndSignature(k, 110, 560, 420, { labelColor: purple, valueColor: text, lineColor: purple });
    k.path(areaBottom(PW, PH, [[0, 860], [320, 830], [638, 850]]), pink);
    k.path(areaBottom(PW, PH, [[0, 880], [320, 850], [638, 870]]), purple, { gradient: violet });
    contact(k, 30, 910, 578, "#fff");
  }
  return card(o, f.side("#ffffff"), k.side("#ffffff"));
}

// ───────────────────────── 07 · Teal "STAFF" (KH) ─────────────────────────
function s07(o: Orientation): CardDesign {
  const teal = "#0f766e", tealDark = "#0b5d57", orange = "#f26b3a", light = "#d6efec", text = "#1f2937";
  const f = B(o, "km");
  const k = B(o, "km");
  const staff = (b: Builder, barW: number, top: number, step: number, size: number) => {
    b.rect(0, 0, barW, b.H, teal, { n: "Side bar", locked: true });
    b.rect(barW, 0, 8, b.H, orange, { n: "Side line", locked: true });
    "STAFF".split("").forEach((ch, i) => b.text(0, top + i * step, barW, step, ch, { f: "Poppins", s: size, b: true, c: "#fff", a: "center", n: "STAFF" }));
    b.text(0, top + 5 * step, barW, 50, "• • • •", { f: "Poppins", s: 20, c: "#fff", a: "center" });
  };
  if (o === "landscape") {
    f.ellipse(860, -100, 240, 240, light);
    f.ellipse(915, -45, 150, 150, "#bfe5e0");
    staff(f, 90, 40, 95, 58);
    header(f, 130, 30, { badge: orange, mark: tealDark, color: teal, tagColor: "#6b7280", size: 58, w: 520 });
    f.image(135, 140, 250, 270, "photo", { r: 28, stroke: teal, sw: 12 });
    f.barcode(130, 490, 265, 85, { box: "#fff" });
    const y = nameBlock(f, 420, 170, 560, { nameColor: teal, posColor: orange });
    infoRows(f, 450, y + 12, { labelColor: teal, valueColor: text, w: 520 });

    k.rect(0, 0, LW, 105, teal, { locked: true });
    k.rect(0, 105, LW, 8, orange, { locked: true });
    k.ellipse(840, -90, 230, 230, "#14b8a6", { opacity: 0.35 });
    header(k, 40, 20, { badge: orange, mark: "#fff", color: "#fff", tagColor: "#ccfbf1", size: 56 });
    terms(k, 60, 140, 520, { titleColor: teal, textColor: text, marker: "square", markerColor: orange });
    datesAndSignature(k, 610, 160, 360, { labelColor: teal, valueColor: text, lineColor: text });
    k.rect(0, 545, LW, 8, orange, { locked: true });
    k.rect(0, 553, LW, 85, teal, { locked: true });
    contact(k, 0, 563, LW, "#fff");
  } else {
    f.ellipse(490, -90, 240, 240, light);
    f.ellipse(540, -35, 140, 140, "#bfe5e0");
    staff(f, 85, 120, 130, 60);
    header(f, 115, 35, { badge: orange, mark: tealDark, color: teal, tagColor: "#6b7280", size: 54, w: 470 });
    f.image(220, 170, 290, 300, "photo", { r: 30, stroke: teal, sw: 12 });
    const y = nameBlock(f, 110, 495, 510, { nameColor: teal, posColor: orange });
    infoRows(f, 125, y + 12, { labelColor: teal, valueColor: text, w: 490, labelW: 130 });
    f.barcode(175, 855, 380, 85, { box: "#fff" });

    k.rect(0, 0, PW, 160, teal, { locked: true });
    k.rect(0, 160, PW, 8, orange, { locked: true });
    k.ellipse(470, -90, 250, 250, "#14b8a6", { opacity: 0.35 });
    header(k, 40, 42, { badge: orange, mark: "#fff", color: "#fff", tagColor: "#ccfbf1", size: 56, w: 480 });
    terms(k, 50, 200, 540, { titleColor: teal, textColor: text, marker: "square", markerColor: orange });
    datesAndSignature(k, 110, 565, 420, { labelColor: teal, valueColor: text, lineColor: text });
    k.rect(0, 880, PW, 8, orange, { locked: true });
    k.rect(0, 888, PW, 123, teal, { locked: true });
    contact(k, 30, 915, 578, "#fff");
  }
  return card(o, f.side("#ffffff"), k.side("#ffffff"));
}

// ───────────────────────── 08 · Yellow & black (EN) ─────────────────────────
function s08(o: Orientation): CardDesign {
  const black = "#17181c", yellow = "#ffc21a", stripe = "#2c2e33";
  const f = B(o, "en");
  const k = B(o, "en");
  const slashes = (b: Builder, x: number, y: number, h: number, color: string) => {
    for (let i = 0; i < 5; i++) {
      const sx = x + i * 30;
      b.path(poly([[sx + 14, y], [sx + 26, y], [sx + 12, y + h], [sx, y + h]]), color, { n: "Slash" });
    }
  };
  if (o === "landscape") {
    f.path(poly([[0, 120], [400, 120], [310, 638], [0, 638]]), yellow);
    f.path(poly([[400, 120], [445, 120], [355, 638], [310, 638]]), stripe);
    slashes(f, 820, 40, 60, yellow);
    header(f, 40, 25, { badge: yellow, mark: black, color: "#fff", tagColor: "#9ca3af", size: 62, w: 520 });
    f.image(45, 150, 270, 280, "photo", { r: 30, stroke: black, sw: 14 });
    f.barcode(45, 500, 270, 85, { box: "#fff" });
    const y = nameBlock(f, 420, 180, 560, { nameColor: "#fff", posColor: yellow, deco: { kind: "pill", color: yellow, textColor: black } });
    infoRows(f, 460, y + 4, { labelColor: yellow, valueColor: "#fff", w: 520 });

    k.path(poly([[0, 0], [1011, 0], [1011, 55], [0, 110]]), yellow);
    terms(k, 70, 125, 520, { titleColor: yellow, textColor: "#fff", marker: "square", markerColor: yellow });
    datesAndSignature(k, 610, 140, 360, { labelColor: yellow, valueColor: "#fff", lineColor: "#fff" });
    k.path(poly([[0, 505], [1011, 470], [1011, 638], [0, 638]]), yellow);
    header(k, 40, 528, { badge: "#fff", mark: black, color: black, tagColor: "#3f3f46", size: 58, w: 420 });
    contact(k, 520, 545, 460, black, { align: "right", size: 18 });
  } else {
    f.path(poly([[0, 260], [638, 150], [638, 420], [0, 560]]), yellow);
    f.path(poly([[0, 560], [638, 420], [638, 446], [0, 586]]), stripe);
    slashes(f, 480, 185, 55, black);
    header(f, 40, 35, { badge: yellow, mark: black, color: "#fff", tagColor: "#9ca3af", size: 58, w: 500 });
    f.image(179, 235, 280, 290, "photo", { r: 30, stroke: black, sw: 14 });
    const y = nameBlock(f, 40, 585, 558, { nameColor: "#fff", posColor: yellow, deco: { kind: "pill", color: yellow, textColor: black } });
    infoRows(f, 80, y, { labelColor: yellow, valueColor: "#fff", w: 520, rowH: 40 });
    f.barcode(129, 915, 380, 75, { box: "#fff" });

    k.path(poly([[0, 0], [638, 0], [638, 70], [0, 150]]), yellow);
    terms(k, 50, 170, 540, { titleColor: yellow, textColor: "#fff", marker: "square", markerColor: yellow });
    datesAndSignature(k, 110, 500, 420, { labelColor: yellow, valueColor: "#fff", lineColor: "#fff" });
    k.path(poly([[0, 790], [638, 750], [638, 1011], [0, 1011]]), yellow);
    header(k, 0, 785, { align: "center", w: PW, badge: black, mark: yellow, color: black, tagColor: "#3f3f46", size: 50 });
    contact(k, 30, 940, 578, black, { size: 17 });
  }
  return card(o, f.side(black), k.side(black));
}

// ───────────────────────── 09 · Maroon & cream (KH) ─────────────────────────
function s09(o: Orientation): CardDesign {
  const maroon = "#7f1d2d", gold = "#c9a227", cream = "#fdf6e3", text = "#1f2937";
  const f = B(o, "km");
  const k = B(o, "km");
  const star = (b: Builder, cx: number, cy: number, r: number) => b.path(poly(starPts(cx, cy, r)), gold, { n: "Star" });
  const frame = (b: Builder) => {
    b.rect(16, 16, b.W - 32, b.H - 32, "transparent", { stroke: gold, sw: 3, n: "Frame", locked: true });
    b.rect(28, 28, b.W - 56, b.H - 56, "transparent", { stroke: gold, sw: 1.5, n: "Frame", locked: true });
    star(b, 22, 22, 22);
    star(b, b.W - 22, 22, 22);
    star(b, 22, b.H - 22, 22);
    star(b, b.W - 22, b.H - 22, 22);
  };
  if (o === "landscape") {
    f.path(areaTop(LW, [[0, 140], [505, 178], [1011, 140]]), gold);
    f.path(areaTop(LW, [[0, 120], [505, 158], [1011, 120]]), maroon);
    star(f, 55, 58, 26);
    star(f, 956, 58, 26);
    header(f, 300, 22, { badge: gold, mark: maroon, color: "#fff", tagColor: "#fde68a", size: 60, w: 480 });
    f.image(50, 180, 280, 280, "photo", { shape: "circle", stroke: gold, sw: 10 });
    f.barcode(55, 505, 270, 85, { box: "#fff" });
    const y = nameBlock(f, 380, 195, 600, { nameColor: maroon, posColor: "#374151", deco: { kind: "dline", color: gold } });
    infoRows(f, 430, y + 8, { labelColor: maroon, valueColor: text, w: 520 });
    f.rect(0, 600, LW, 12, gold, { locked: true });
    f.rect(0, 612, LW, 26, maroon, { locked: true });

    frame(k);
    terms(k, 70, 50, 520, { titleColor: maroon, textColor: text, marker: "diamond", markerColor: gold });
    datesAndSignature(k, 610, 70, 360, { labelColor: maroon, valueColor: text, lineColor: text });
    k.rect(60, 470, 891, 120, maroon, { r: 14, stroke: gold, sw: 3, n: "Footer box", locked: true });
    k.text(90, 480, 420, 100, COPY.km.company, { f: "Moul", s: 30, c: "#fde68a", fit: true, n: "Company" });
    contact(k, 500, 497, 420, "#fff", { align: "right", size: 18 });
  } else {
    f.path(areaTop(PW, [[0, 370], [319, 450], [638, 370]]), gold);
    f.path(areaTop(PW, [[0, 345], [319, 425], [638, 345]]), maroon);
    star(f, 60, 255, 24);
    star(f, 578, 255, 24);
    header(f, 0, 30, { align: "center", w: PW, badge: gold, mark: maroon, color: "#fff", tagColor: "#fde68a", size: 56 });
    f.image(179, 232, 280, 280, "photo", { shape: "circle", stroke: gold, sw: 10 });
    const y = nameBlock(f, 40, 540, 558, { nameColor: maroon, posColor: "#374151", deco: { kind: "dline", color: gold } });
    infoRows(f, 90, y + 8, { labelColor: maroon, valueColor: text, w: 500 });
    f.barcode(129, 895, 380, 75, { box: "#fff" });
    f.rect(0, 985, PW, 8, gold, { locked: true });
    f.rect(0, 993, PW, 18, maroon, { locked: true });

    frame(k);
    terms(k, 60, 60, 520, { titleColor: maroon, textColor: text, marker: "diamond", markerColor: gold });
    datesAndSignature(k, 110, 420, 420, { labelColor: maroon, valueColor: text, lineColor: text });
    k.rect(50, 760, 538, 200, maroon, { r: 14, stroke: gold, sw: 3, n: "Footer box", locked: true });
    contact(k, 70, 778, 498, "#fff", { company: true, companyColor: "#fde68a", size: 18 });
  }
  return card(o, f.side(cream), k.side(cream));
}

// ───────────────────────── 10 · Sky blue & teal (EN) ─────────────────────────
function s10(o: Orientation): CardDesign {
  const blue = "#0b74d8", sky = "#5aa9f0", pale = "#eaf4fe", teal = "#14b8a6", dot = "#2196f3", ink = "#1f2a44", text = "#374151";
  const f = B(o, "en");
  const k = B(o, "en");
  if (o === "landscape") {
    f.path(areaTop(LW, [[0, 260], [400, 180], [800, 120], [1011, 80]]), pale);
    f.ellipse(690, -290, 520, 480, sky);
    f.ellipse(725, -270, 470, 430, blue);
    f.ellipse(895, 150, 62, 62, teal);
    f.ellipse(960, 235, 26, 26, dot);
    f.path("M 0 555 C 90 585 170 625 270 638 L 0 638 Z", blue);
    header(f, 40, 30, { badge: blue, mark: "#fff", color: ink, tagColor: "#6b7280", size: 62, w: 520 });
    f.ellipse(42, 140, 290, 290, "#ffffff", { stroke: "#29a3f5", sw: 10 });
    f.image(60, 158, 254, 254, "photo", { shape: "circle" });
    f.barcode(55, 480, 270, 85, { box: "#fff" });
    const y = nameBlock(f, 380, 205, 600, { nameColor: ink, posColor: blue, deco: { kind: "bar", color: teal } });
    infoRows(f, 430, y + 8, { labelColor: blue, valueColor: text, w: 540 });

    k.ellipse(-230, -310, 400, 390, blue);
    k.ellipse(150, 30, 44, 44, teal);
    terms(k, 70, 60, 520, { titleColor: blue, textColor: text, marker: "dot", markerColor: teal });
    datesAndSignature(k, 610, 70, 360, { labelColor: blue, valueColor: ink, lineColor: ink });
    k.path(areaBottom(LW, LH, [[0, 500], [500, 530], [1011, 495]]), sky);
    k.path(areaBottom(LW, LH, [[0, 520], [500, 550], [1011, 515]]), blue);
    k.text(40, 560, 440, 60, COPY.en.company, { f: "Poppins", s: 32, b: true, c: "#fff", fit: true, n: "Company" });
    contact(k, 500, 562, 470, "#fff", { align: "right", size: 18 });
  } else {
    f.path(areaTop(PW, [[0, 520], [300, 420], [638, 360]]), pale);
    f.ellipse(430, -210, 420, 420, sky);
    f.ellipse(455, -225, 390, 390, blue);
    f.ellipse(515, 250, 70, 70, teal);
    f.ellipse(565, 345, 30, 30, dot);
    f.ellipse(-70, 945, 150, 150, teal, { opacity: 0.9 });
    header(f, 30, 35, { badge: blue, mark: "#fff", color: ink, tagColor: "#6b7280", size: 56, w: 330 });
    f.ellipse(164, 185, 310, 310, "#ffffff", { stroke: "#29a3f5", sw: 10 });
    f.image(182, 203, 274, 274, "photo", { shape: "circle" });
    const y = nameBlock(f, 40, 525, 558, { nameColor: ink, posColor: blue, deco: { kind: "bar", color: teal } });
    infoRows(f, 80, y + 8, { labelColor: blue, valueColor: text, w: 520 });
    f.barcode(129, 890, 380, 80, { box: "#fff" });

    k.ellipse(-160, -210, 460, 410, blue);
    k.ellipse(470, -70, 210, 210, pale);
    k.ellipse(330, 125, 70, 70, teal);
    terms(k, 50, 235, 540, { titleColor: blue, textColor: text, marker: "dot", markerColor: teal });
    datesAndSignature(k, 110, 560, 420, { labelColor: blue, valueColor: ink, lineColor: ink });
    k.path(areaBottom(PW, PH, [[0, 850], [320, 880], [638, 830]]), sky);
    k.path(areaBottom(PW, PH, [[0, 870], [320, 900], [638, 850]]), blue);
    contact(k, 30, 892, 578, "#fff", { company: true });
  }
  return card(o, f.side("#ffffff"), k.side("#ffffff"));
}

export interface Preset {
  id: string;
  km: string;
  en: string;
  lang: Lang;
  colors: string[];
  build: (o: Orientation) => CardDesign;
}

export const PRESETS: Preset[] = [
  { id: "01", km: "ក្រហម & ខ្មៅ", en: "Red & Charcoal", lang: "km", colors: ["#e2203d", "#25252d"], build: s01 },
  { id: "02", km: "ខៀវ សាជីវកម្ម", en: "Corporate Blue", lang: "en", colors: ["#1a62c4", "#2f8ae8"], build: s02 },
  { id: "03", km: "បៃតង & ខៀវស្រាល", en: "Green & Lime", lang: "km", colors: ["#137a3e", "#8cc63f"], build: s03 },
  { id: "04", km: "ខៀវចាស់ & មាស", en: "Navy & Gold", lang: "km", colors: ["#18284f", "#d4a739"], build: s04 },
  { id: "05", km: "ទឹកក្រូច & ខ្មៅ", en: "Orange & Charcoal", lang: "en", colors: ["#f26b0f", "#23262c"], build: s05 },
  { id: "06", km: "ស្វាយ & ផ្កាឈូក", en: "Purple & Pink", lang: "en", colors: ["#4c1d95", "#ec4899"], build: s06 },
  { id: "07", km: "បៃតងចាស់ STAFF", en: "Teal Staff", lang: "km", colors: ["#0f766e", "#f26b3a"], build: s07 },
  { id: "08", km: "លឿង & ខ្មៅ", en: "Yellow & Black", lang: "en", colors: ["#ffc21a", "#17181c"], build: s08 },
  { id: "09", km: "ក្រហមចាស់ & មាស", en: "Maroon & Gold", lang: "km", colors: ["#7f1d2d", "#c9a227"], build: s09 },
  { id: "10", km: "ខៀវមេឃ & បៃតង", en: "Sky Blue & Teal", lang: "en", colors: ["#0b74d8", "#14b8a6"], build: s10 },
];

export function buildPreset(id: string, o: Orientation, layout: DataLayout = "classic"): CardDesign | null {
  const p = PRESETS.find((x) => x.id === id);
  return p ? applyLayout(p.build(o), layout, p.lang) : null;
}
