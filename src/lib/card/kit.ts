// Layout toolkit used to build the preset card designs.
import type {
  BarcodeElement,
  CardElement,
  CardSide,
  ClipShape,
  ImageElement,
  PathElement,
  TextElement,
} from "./types";

export type Pt = [number, number];
export type Lang = "km" | "en";

const r1 = (n: number) => Math.round(n * 10) / 10;
let seq = 0;
const uid = () => `p${(++seq).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// ---------- path helpers ----------

/** Smooth Catmull-Rom curve through points (assumes current point = pts[0]). */
export function curve(pts: Pt[], t = 1): string {
  let d = "";
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * t;
    const c1y = p1[1] + ((p2[1] - p0[1]) / 6) * t;
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * t;
    const c2y = p2[1] - ((p3[1] - p1[1]) / 6) * t;
    d += ` C ${r1(c1x)} ${r1(c1y)} ${r1(c2x)} ${r1(c2y)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}
const M = (p: Pt) => `M ${r1(p[0])} ${r1(p[1])}`;
const Lto = (p: Pt) => ` L ${r1(p[0])} ${r1(p[1])}`;

/** Area above a wavy edge (edge listed left → right). */
export const areaTop = (W: number, e: Pt[]) => `${M([0, 0])}${Lto(e[0])}${curve(e)}${Lto([W, 0])} Z`;
/** Area below a wavy edge (edge listed left → right). */
export const areaBottom = (W: number, H: number, e: Pt[]) => `${M([0, H])}${Lto(e[0])}${curve(e)}${Lto([W, H])} Z`;
/** Area left of a wavy edge (edge listed top → bottom). */
export const areaLeft = (H: number, e: Pt[]) => `${M([0, 0])}${Lto(e[0])}${curve(e)}${Lto([0, H])} Z`;
/** Area right of a wavy edge (edge listed top → bottom). */
export const areaRight = (W: number, H: number, e: Pt[]) => `${M([W, 0])}${Lto(e[0])}${curve(e)}${Lto([W, H])} Z`;
/** Band between two wavy edges (both left → right). */
export const band = (top: Pt[], bottom: Pt[]) => `${M(top[0])}${curve(top)}${Lto(bottom[bottom.length - 1])}${curve([...bottom].reverse())} Z`;
/** Straight polygon. */
export const poly = (pts: Pt[]) => `${M(pts[0])}${pts.slice(1).map(Lto).join("")} Z`;
/** Pointy-top hexagon centred in a box. */
export const hexPts = (x: number, y: number, w: number, h: number): Pt[] => [
  [x + w / 2, y],
  [x + w, y + h * 0.25],
  [x + w, y + h * 0.75],
  [x + w / 2, y + h],
  [x, y + h * 0.75],
  [x, y + h * 0.25],
];
export const diamondPts = (cx: number, cy: number, rx: number, ry = rx): Pt[] => [
  [cx, cy - ry],
  [cx + rx, cy],
  [cx, cy + ry],
  [cx - rx, cy],
];
/** 8-point star. */
export function starPts(cx: number, cy: number, R: number, r = R * 0.45, n = 8): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI / n) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? R : r;
    out.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
  }
  return out;
}

// ---------- text styles ----------

export interface TS {
  f?: string; // font family
  s?: number; // size
  c?: string; // colour
  b?: boolean; // bold
  i?: boolean;
  a?: "left" | "center" | "right";
  v?: "top" | "middle" | "bottom";
  lh?: number;
  ls?: number;
  fit?: boolean;
  n?: string; // layer name
}

// ---------- builder ----------

type Slot = NonNullable<CardElement["slot"]>;

export class Builder {
  els: CardElement[] = [];
  private curSlot: Slot | undefined;

  /** Tag every element created inside fn with a data slot. */
  tag<T>(slot: Slot, fn: () => T): T {
    const prev = this.curSlot;
    this.curSlot = slot;
    try {
      return fn();
    } finally {
      this.curSlot = prev;
    }
  }
  constructor(
    public W: number,
    public H: number,
    public lang: Lang,
  ) {}

  private base() {
    return { id: uid(), rotation: 0, opacity: 1, ...(this.curSlot ? { slot: this.curSlot } : {}) };
  }

  /** Decorative vector in full-card coordinates (locked by default). */
  path(d: string, fill: string, o: { gradient?: string; angle?: number; n?: string; opacity?: number; stroke?: string; sw?: number; unlocked?: boolean } = {}) {
    const el: PathElement = {
      ...this.base(),
      type: "path",
      name: o.n ?? "Shape",
      x: 0,
      y: 0,
      width: this.W,
      height: this.H,
      pathWidth: this.W,
      pathHeight: this.H,
      data: d,
      fill,
      gradient: o.gradient,
      gradientAngle: o.angle,
      stroke: o.stroke,
      strokeWidth: o.sw,
      opacity: o.opacity ?? 1,
      locked: !o.unlocked,
    };
    this.els.push(el);
    return this;
  }

  rect(x: number, y: number, w: number, h: number, fill: string, o: { r?: number; stroke?: string; sw?: number; n?: string; gradient?: string; angle?: number; opacity?: number; locked?: boolean } = {}) {
    this.els.push({
      ...this.base(),
      type: "rect",
      name: o.n ?? "Rectangle",
      x, y, width: w, height: h,
      fill,
      cornerRadius: o.r ?? 0,
      stroke: o.stroke,
      strokeWidth: o.sw,
      gradient: o.gradient,
      gradientAngle: o.angle,
      opacity: o.opacity ?? 1,
      locked: o.locked,
    });
    return this;
  }

  ellipse(x: number, y: number, w: number, h: number, fill: string, o: { stroke?: string; sw?: number; n?: string; opacity?: number; locked?: boolean } = {}) {
    this.els.push({ ...this.base(), type: "ellipse", name: o.n ?? "Circle", x, y, width: w, height: h, fill, stroke: o.stroke, strokeWidth: o.sw, opacity: o.opacity ?? 1, locked: o.locked ?? true });
    return this;
  }

  line(x1: number, y1: number, x2: number, y2: number, stroke: string, sw = 3, o: { dash?: boolean; n?: string } = {}) {
    this.els.push({ ...this.base(), type: "line", name: o.n ?? "Line", x: x1, y: y1, width: x2 - x1, height: y2 - y1, stroke, strokeWidth: sw, dash: o.dash });
    return this;
  }

  text(x: number, y: number, w: number, h: number, text: string, s: TS = {}) {
    const style = (s.b && s.i ? "bold italic" : s.b ? "bold" : s.i ? "italic" : "normal") as TextElement["fontStyle"];
    this.els.push({
      ...this.base(),
      type: "text",
      name: s.n,
      x, y, width: w, height: h,
      text,
      fontFamily: s.f ?? (this.lang === "km" ? "Kantumruy Pro" : "Poppins"),
      fontSize: s.s ?? 24,
      fontStyle: style,
      fill: s.c ?? "#1f2937",
      align: s.a ?? "left",
      verticalAlign: s.v ?? "middle",
      lineHeight: s.lh ?? 1.25,
      letterSpacing: s.ls ?? 0,
      autoFit: s.fit,
    });
    return this;
  }

  image(x: number, y: number, w: number, h: number, binding: ImageElement["binding"], o: { shape?: ClipShape; stroke?: string; sw?: number; r?: number; fit?: ImageElement["fit"]; placeholder?: string; n?: string } = {}) {
    this.els.push({
      ...this.base(),
      ...(binding === "photo" ? { slot: "photo" as const } : {}),
      type: "image",
      name: o.n ?? (binding === "photo" ? "Photo" : binding === "logo" ? "Logo" : binding === "signature" ? "Signature" : "Image"),
      x, y, width: w, height: h,
      binding,
      fit: o.fit ?? (binding === "photo" ? "cover" : "contain"),
      cornerRadius: o.r ?? 0,
      clipShape: o.shape ?? "rect",
      stroke: o.stroke,
      strokeWidth: o.sw,
      placeholderColor: o.placeholder,
    });
    return this;
  }

  barcode(x: number, y: number, w: number, h: number, o: { color?: string; bg?: string; box?: string; boxR?: number; pad?: number } = {}) {
    return this.tag("barcode", () => this.barcodeInner(x, y, w, h, o));
  }

  private barcodeInner(x: number, y: number, w: number, h: number, o: { color?: string; bg?: string; box?: string; boxR?: number; pad?: number }) {
    const pad = o.pad ?? 14;
    if (o.box) this.rect(x, y, w, h, o.box, { r: o.boxR ?? 8, n: "Barcode box" });
    const el: BarcodeElement = {
      ...this.base(),
      type: "barcode",
      name: "Barcode",
      x: o.box ? x + pad : x,
      y: o.box ? y + pad : y,
      width: o.box ? w - pad * 2 : w,
      height: o.box ? h - pad * 2 : h,
      value: "{{employeeCode}}",
      color: o.color ?? "#111111",
      background: o.bg ?? o.box ?? "#ffffff",
    };
    this.els.push(el);
    return this;
  }

  qr(x: number, y: number, size: number, o: { fill?: string; bg?: string } = {}) {
    this.els.push({ ...this.base(), type: "qr", name: "QR", x, y, width: size, height: size, fill: o.fill ?? "#111827", background: o.bg ?? "#ffffff" });
    return this;
  }

  side(color: string, radius = 0, border?: { color: string; width: number }): CardSide {
    return {
      background: { color, imageFit: "cover", borderColor: border?.color ?? "#e5e7eb", borderWidth: border?.width ?? 0, borderRadius: radius },
      elements: this.els,
    };
  }
}

// ---------- copy ----------

export const COPY = {
  km: {
    name: "{{nameKh}}",
    position: "{{positionKh}}",
    company: "{{companyNameKh}}",
    tagline: "{{companyTaglineKh}}",
    address: "{{companyAddressKh}}",
    labels: ["អត្តលេខ", "ថ្ងៃកំណើត", "ទូរស័ព្ទ", "អ៊ីមែល"],
    termsTitle: "លក្ខខណ្ឌប្រើប្រាស់",
    terms: [
      "កាតនេះជាកម្មសិទ្ធិរបស់ក្រុមហ៊ុន\nមិនអាចផ្ទេរឱ្យអ្នកដទៃបានឡើយ។",
      "បុគ្គលិកត្រូវពាក់កាតនេះ\nគ្រប់ពេលបំពេញការងារ។",
      "ករណីបាត់ ឬរើសបាន សូមជូនដំណឹង\nមកក្រុមហ៊ុនវិញជាបន្ទាន់។",
    ],
    joined: "ថ្ងៃចូលធ្វើការ :",
    expiry: "ថ្ងៃផុតកំណត់ :",
    signature: "ហត្ថលេខាអ្នកគ្រប់គ្រង",
    nameFont: "Moul",
    titleFont: "Moul",
    font: "Kantumruy Pro",
  },
  en: {
    name: "{{nameEn}}",
    position: "{{position}}",
    company: "{{companyName}}",
    tagline: "{{companyTagline}}",
    address: "{{companyAddress}}",
    labels: ["ID No", "DOB", "Phone", "Email"],
    termsTitle: "TERMS & CONDITIONS",
    terms: [
      "This card is company property\nand is not transferable.",
      "Staff must wear this card\nat all times while on duty.",
      "If found, please return it\nto the company address below.",
    ],
    joined: "Joined Date :",
    expiry: "Expiry Date :",
    signature: "Authorised Signature",
    nameFont: "Poppins",
    titleFont: "Poppins",
    font: "Poppins",
  },
} as const;

export const VALUES = ["{{employeeCode}}", "{{dateOfBirth}}", "{{phone}}", "{{email}}"];

// ---------- content blocks ----------

/** Hexagon badge with the company logo (or a diamond mark) inside. */
export function logoBadge(b: Builder, x: number, y: number, size: number, badge: string, mark: string) {
  b.path(poly(hexPts(x, y, size, size)), badge, { n: "Logo badge" });
  b.image(x + size * 0.14, y + size * 0.14, size * 0.72, size * 0.72, "logo", { placeholder: mark });
}

export interface HeaderOpts {
  badge: string;
  mark: string;
  color: string;
  tagColor?: string;
  size?: number; // badge size
  align?: "left" | "center";
  w?: number;
  nameSize?: number;
}

/** Logo badge + company name + tagline. */
export function header(b: Builder, x: number, y: number, o: HeaderOpts) {
  const c = COPY[b.lang];
  const s = o.size ?? 72;
  const km = b.lang === "km";
  const ns = o.nameSize ?? (km ? 32 : 38);
  if (o.align === "center") {
    const w = o.w ?? b.W;
    logoBadge(b, x + w / 2 - s / 2, y, s, o.badge, o.mark);
    b.text(x, y + s + 8, w, ns * 1.7, c.company, { f: km ? "Moul" : "Poppins", s: ns, b: !km, c: o.color, a: "center", fit: true, n: "Company" });
    b.text(x, y + s + 8 + ns * 1.6, w, 30, c.tagline, { s: 18, c: o.tagColor ?? o.color, a: "center", n: "Tagline" });
    return;
  }
  logoBadge(b, x, y, s, o.badge, o.mark);
  const tx = x + s + 18;
  const w = o.w ?? 560;
  b.text(tx, y + (km ? -6 : 0), w, ns * 1.6, c.company, { f: km ? "Moul" : "Poppins", s: ns, b: !km, c: o.color, fit: true, n: "Company" });
  b.text(tx, y + ns * 1.45, w, 28, c.tagline, { s: 17, c: o.tagColor ?? o.color, n: "Tagline" });
}

export interface NameOpts {
  nameColor: string;
  posColor: string;
  align?: "left" | "center";
  nameSize?: number;
  posSize?: number;
  /** "line" = thin divider, "bar" = short thick bar, "pill" = position inside a pill */
  deco?: { kind: "line" | "bar" | "pill" | "dline"; color: string; textColor?: string };
}

/** Employee name + position. Returns the y below the block. */
export function nameBlock(b: Builder, x: number, y: number, w: number, o: NameOpts): number {
  return b.tag("name", () => nameBlockInner(b, x, y, w, o));
}

function nameBlockInner(b: Builder, x: number, y: number, w: number, o: NameOpts): number {
  const c = COPY[b.lang];
  const km = b.lang === "km";
  const ns = o.nameSize ?? (km ? 46 : 54);
  const ps = o.posSize ?? (km ? 26 : 28);
  const a = o.align ?? "center";
  const nh = ns * (km ? 1.9 : 1.35);
  b.text(x, y, w, nh, c.name, { f: c.nameFont, s: ns, b: !km, c: o.nameColor, a, fit: true, n: "Name" });
  let cy = y + nh;
  if (o.deco?.kind === "pill") {
    const pw = Math.min(w * 0.75, 330);
    const px = a === "center" ? x + (w - pw) / 2 : x;
    b.rect(px, cy + 2, pw, ps * 1.7, o.deco.color, { r: ps, n: "Position pill" });
    b.text(px, cy + 2, pw, ps * 1.7, c.position, { s: ps, b: true, c: o.deco.textColor ?? "#111", a: "center", n: "Position" });
    return cy + ps * 1.7 + 24;
  }
  b.text(x, cy, w, ps * 1.6, c.position, { s: ps, c: o.posColor, a, n: "Position" });
  cy += ps * 1.6 + 6;
  if (o.deco?.kind === "line" || o.deco?.kind === "dline") {
    const lw = w * 0.62;
    const lx = a === "center" ? x + (w - lw) / 2 : x;
    b.line(lx, cy + 4, lx + lw, cy + 4, o.deco.color, 3);
    if (o.deco.kind === "dline") b.path(poly(diamondPts(lx + lw / 2, cy + 4, 10)), o.deco.color, { n: "Diamond" });
    cy += 22;
  } else if (o.deco?.kind === "bar") {
    const lw = 70;
    const lx = a === "center" ? x + (w - lw) / 2 : x;
    b.rect(lx, cy + 2, lw, 8, o.deco.color, { r: 4, n: "Bar" });
    cy += 24;
  }
  return cy;
}

export interface RowsOpts {
  labelColor: string;
  valueColor: string;
  labelW?: number;
  rowH?: number;
  size?: number;
  w?: number;
  labelBold?: boolean;
}

/** Label : value rows for ID, DOB, phone, email. */
export function infoRows(b: Builder, x: number, y: number, o: RowsOpts) {
  b.tag("rows", () => infoRowsInner(b, x, y, o));
}

function infoRowsInner(b: Builder, x: number, y: number, o: RowsOpts) {
  const c = COPY[b.lang];
  const lw = o.labelW ?? (b.lang === "km" ? 140 : 130);
  const rh = o.rowH ?? 44;
  const s = o.size ?? 23;
  const w = o.w ?? 520;
  c.labels.forEach((label, i) => {
    b.text(x, y + i * rh, lw, rh, label, { s, b: o.labelBold ?? true, c: o.labelColor, n: `Label ${i + 1}` });
    b.text(x + lw, y + i * rh, w - lw, rh, `:  ${VALUES[i]}`, { s, c: o.valueColor, fit: true, n: `Value ${i + 1}` });
  });
}

export type Marker = "dot" | "square" | "diamond" | "chevron";

export interface TermsOpts {
  titleColor: string;
  textColor: string;
  marker: Marker;
  markerColor: string;
  align?: "left" | "center";
  size?: number;
  gap?: number;
  titleSize?: number;
}

/** Terms title + bulleted conditions. Returns bottom y. */
export function terms(b: Builder, x: number, y: number, w: number, o: TermsOpts): number {
  return b.tag("terms", () => termsInner(b, x, y, w, o));
}

function termsInner(b: Builder, x: number, y: number, w: number, o: TermsOpts): number {
  const c = COPY[b.lang];
  const km = b.lang === "km";
  const ts = o.titleSize ?? (km ? 30 : 28);
  b.text(x, y, w, ts * 1.8, c.termsTitle, { f: c.titleFont, s: ts, b: !km, c: o.titleColor, a: o.align ?? "center", n: "Terms title" });
  const s = o.size ?? (km ? 21 : 22);
  const gap = o.gap ?? (km ? 90 : 82);
  let cy = y + ts * 1.8 + 12;
  for (const t of c.terms) {
    const my = cy + s * 0.75;
    const ms = 14;
    if (o.marker === "dot") b.ellipse(x, my - ms / 2, ms, ms, o.markerColor, { n: "Bullet" });
    else if (o.marker === "square") b.rect(x, my - ms / 2, ms, ms, o.markerColor, { n: "Bullet" });
    else if (o.marker === "diamond") b.path(poly(diamondPts(x + ms / 2, my, ms / 2 + 2)), o.markerColor, { n: "Bullet" });
    else b.text(x - 4, my - 18, 24, 36, "›", { f: "Poppins", s: 40, b: true, c: o.markerColor, n: "Bullet" });
    b.text(x + 32, cy, w - 32, gap - 10, t, { s, c: o.textColor, lh: 1.45, v: "top", n: "Term" });
    cy += gap;
  }
  return cy;
}

export interface DatesOpts {
  labelColor: string;
  valueColor: string;
  lineColor: string;
  sigColor?: string;
  size?: number;
}

/** Joined / expiry dates, signature slot, line and label. */
export function datesAndSignature(b: Builder, x: number, y: number, w: number, o: DatesOpts) {
  b.tag("dates", () => datesInner(b, x, y, w, o));
}

function datesInner(b: Builder, x: number, y: number, w: number, o: DatesOpts) {
  const c = COPY[b.lang];
  const s = o.size ?? 23;
  const lw = w * 0.56;
  [
    [c.joined, "{{joinDate}}"],
    [c.expiry, "{{expiryDate}}"],
  ].forEach(([l, v], i) => {
    b.text(x, y + i * 44, lw, 44, l, { s, b: true, c: o.labelColor, a: "right", n: i ? "Expiry label" : "Joined label" });
    b.text(x + lw + 8, y + i * 44, w - lw - 8, 44, v, { s, c: o.valueColor, n: i ? "Expiry" : "Joined" });
  });
  const sy = y + 104;
  b.image(x + w * 0.12, sy, w * 0.76, 86, "signature", { placeholder: o.sigColor ?? o.valueColor });
  b.line(x + w * 0.04, sy + 96, x + w * 0.96, sy + 96, o.lineColor, 2);
  b.text(x, sy + 104, w, 36, c.signature, { s: 19, c: o.valueColor, a: "center", n: "Signature label" });
}

/** Company address + "phone | email" lines. */
export function contact(b: Builder, x: number, y: number, w: number, color: string, o: { size?: number; align?: "left" | "center" | "right"; company?: boolean; companyColor?: string } = {}) {
  const c = COPY[b.lang];
  const s = o.size ?? 19;
  let cy = y;
  if (o.company) {
    const km = b.lang === "km";
    b.text(x, cy, w, 52, c.company, { f: km ? "Moul" : "Poppins", s: km ? 26 : 30, b: !km, c: o.companyColor ?? color, a: o.align ?? "center", fit: true, n: "Company" });
    cy += 50;
  }
  b.text(x, cy, w, s * 1.6, c.address, { s, c: color, a: o.align ?? "center", n: "Company address" });
  b.text(x, cy + s * 1.5, w, s * 1.6, "{{companyPhone}}  |  {{companyEmail}}", { s, c: color, a: o.align ?? "center", n: "Company contact" });
}
