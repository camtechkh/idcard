// Data layouts. A preset style draws decoration + data blocks tagged with
// `slot`; a layout swaps the data blocks for another arrangement inside the
// same area, reusing the style's own colours and fonts.
import { Builder, type Lang } from "./kit";
import type { CardDesign, CardElement, CardSide, LineElement, TextElement } from "./types";

export type DataLayout = "classic" | "bilingual" | "compact";
export const DATA_LAYOUTS: DataLayout[] = ["classic", "bilingual", "compact"];

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function bbox(all: CardElement[]): Box | null {
  // full-card decorative paths (e.g. a divider's diamond) would swallow the whole card
  const els = all.filter((e) => e.type !== "path");
  if (!els.length) return null;
  const x1 = Math.min(...els.map((e) => e.x));
  const y1 = Math.min(...els.map((e) => e.y));
  const x2 = Math.max(...els.map((e) => e.x + e.width));
  const y2 = Math.max(...els.map((e) => e.y + Math.max(e.height, 0)));
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

const texts = (els: CardElement[]) => els.filter((e): e is TextElement => e.type === "text");
const byName = (els: CardElement[], name: string) => texts(els).find((e) => e.name === name);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Insert new elements where the removed block was (keeps layer order). */
function replaceBlock(side: CardSide, slots: string[], make: (b: Builder) => void, W: number, H: number, lang: Lang): CardSide {
  const idx = side.elements.findIndex((e) => e.slot && slots.includes(e.slot));
  const kept = side.elements.filter((e) => !(e.slot && slots.includes(e.slot)));
  const b = new Builder(W, H, lang);
  make(b);
  const at = idx < 0 ? kept.length : side.elements.slice(0, idx).filter((e) => !(e.slot && slots.includes(e.slot))).length;
  return { ...side, elements: [...kept.slice(0, at), ...b.els, ...kept.slice(at)] };
}

const ROWS_BI: [string, string, string][] = [
  ["ភេទ", "Gender", "{{gender}}"],
  ["សញ្ជាតិ", "Nationality", "{{nationality}}"],
  ["ថ្ងៃកំណើត", "Date of Birth", "{{dateOfBirth}}"],
  ["មុខតំណែង", "Position", "{{position}}"],
  ["អត្តលេខ", "ID No", "{{employeeCode}}"],
  ["ផុតកំណត់", "Expiry Date", "{{expiryDate}}"],
];

function frontBilingual(design: CardDesign, lang: Lang): CardSide {
  const side = design.front;
  const block = side.elements.filter((e) => e.slot === "name" || e.slot === "rows");
  const R0 = bbox(block);
  if (!R0) return side;
  // Give the 7 rows more room: down to the barcode's bottom. If the barcode sits
  // right under the details (portrait), the QR replaces it.
  const R = { ...R0 };
  const slots = ["name", "rows"];
  const bc = bbox(side.elements.filter((e) => e.slot === "barcode"));
  if (bc) {
    const overlapX = bc.x < R0.x + R0.w && bc.x + bc.w > R0.x;
    if (overlapX && bc.y >= R0.y + R0.h - 20) {
      slots.push("barcode");
      R.h = bc.y + bc.h - R0.y;
    } else if (!overlapX) {
      R.h = Math.max(R0.h, bc.y + bc.h - R0.y);
    }
  }
  const nameEl = byName(block, "Name");
  const nameColor = nameEl?.fill ?? "#111827";
  const nameFont = nameEl?.fontFamily ?? (lang === "km" ? "Moul" : "Poppins");
  const labelColor = byName(block, "Label 1")?.fill ?? nameColor;
  const valueColor = byName(block, "Value 1")?.fill ?? "#1f2937";
  const expiryColor = "#e11d48";

  return replaceBlock(side, slots, (b) => {
    const km = lang === "km";
    const q = clamp(Math.min(R.h * 0.4, R.w * 0.3), 120, 190);
    const qx = R.x + R.w - q;
    const qy = R.y + R.h - q;
    const hh = clamp(R.h * 0.2, 52, 72);
    b.text(R.x, R.y, R.w, hh, km ? "{{nameKh}}" : "{{nameEn}}", { f: nameFont, s: hh * (km ? 0.52 : 0.6), b: !km, c: nameColor, fit: true, n: "Name" });
    const rows: [string, string, string][] = [[km ? "ឈ្មោះ" : "ឈ្មោះ", "Name", km ? "{{nameEn}}" : "{{nameKh}}"], ...ROWS_BI];
    const top = R.y + hh + 2;
    const rh = (R.y + R.h - top) / rows.length;
    const s = clamp(rh * 0.5, 17, 24);
    const labelW = clamp(R.w * 0.44, 170, 235);
    rows.forEach(([kh, en, v], i) => {
      const y = top + i * rh;
      const overlapsQr = y + rh > qy - 6;
      const wr = overlapsQr ? qx - 12 - R.x : R.w;
      b.text(R.x, y, labelW, rh, `${kh} ${en}`, { f: "Kantumruy Pro", s: s * 0.92, b: true, c: labelColor, fit: true, n: `Label ${i + 1}` });
      b.text(R.x + labelW, y, Math.max(60, wr - labelW), rh, `:  ${v}`, {
        f: "Kantumruy Pro",
        s,
        b: i === rows.length - 1,
        c: i === rows.length - 1 ? expiryColor : valueColor,
        fit: true,
        n: `Value ${i + 1}`,
      });
    });
    b.rect(qx - 6, qy - 6, q + 12, q + 12, "#ffffff", { r: 10, n: "QR box" });
    b.qr(qx, qy, q);
  }, design.width, design.height, lang);
}

function frontCompact(design: CardDesign, lang: Lang): CardSide {
  const side = design.front;
  const block = side.elements.filter((e) => e.slot === "name" || e.slot === "rows");
  const R = bbox(block);
  if (!R) return side;
  const nameEl = byName(block, "Name");
  const nameColor = nameEl?.fill ?? "#111827";
  const nameFont = nameEl?.fontFamily ?? (lang === "km" ? "Moul" : "Poppins");
  const labelColor = byName(block, "Label 1")?.fill ?? nameColor;
  const posColor = byName(block, "Position")?.fill ?? "#374151";
  const valueColor = byName(block, "Value 1")?.fill ?? "#1f2937";

  return replaceBlock(side, ["name", "rows"], (b) => {
    const km = lang === "km";
    const q = clamp(Math.min(R.h * 0.78, R.w * 0.44), 150, 250);
    const qx = R.x + R.w - q;
    const qy = R.y + (R.h - q) / 2;
    const tw = qx - 20 - R.x;
    const cy = R.y + R.h / 2;
    const ns = clamp(tw * 0.12, 30, km ? 44 : 50);
    b.text(R.x, cy - ns * 2.6, tw, ns * 1.8, km ? "{{nameKh}}" : "{{nameEn}}", { f: nameFont, s: ns, b: !km, c: nameColor, fit: true, n: "Name" });
    b.text(R.x, cy - ns * 0.85, tw, ns * 1.1, km ? "{{nameEn}}" : "{{nameKh}}", { f: "Kantumruy Pro", s: ns * 0.7, b: true, c: valueColor, fit: true, n: "Name 2" });
    b.text(R.x, cy + ns * 0.3, tw, ns * 1.1, km ? "{{positionKh}}" : "{{position}}", { s: ns * 0.68, c: posColor, fit: true, n: "Position" });
    const pw = Math.min(tw, 260);
    b.rect(R.x, cy + ns * 1.7, pw, ns * 1.25, labelColor, { r: ns * 0.62, n: "ID pill" });
    b.text(R.x, cy + ns * 1.7, pw, ns * 1.25, "ID: {{employeeCode}}", { f: "Poppins", s: ns * 0.62, b: true, c: "#ffffff", a: "center", n: "ID" });
    b.rect(qx - 8, qy - 8, q + 16, q + 16, "#ffffff", { r: 12, n: "QR box" });
    b.qr(qx, qy, q);
  }, design.width, design.height, lang);
}

function backBilingual(design: CardDesign, lang: Lang): CardSide {
  const side = design.back;
  const block = side.elements.filter((e) => e.slot === "dates");
  const D = bbox(block);
  if (!D) return side;
  const labelColor = byName(block, "Joined label")?.fill ?? "#111827";
  const valueColor = byName(block, "Joined")?.fill ?? "#1f2937";
  const lineColor = (block.find((e) => e.type === "line") as LineElement | undefined)?.stroke ?? valueColor;

  return replaceBlock(side, ["dates"], (b) => {
    const { x, y, w, h } = D;
    const s = clamp(h * 0.085, 16, 21);
    b.text(x, y, w, s * 1.7, "ចូលធ្វើការ Joined :  {{joinDate}}", { f: "Kantumruy Pro", s, b: true, c: labelColor, a: "center", fit: true, n: "Joined" });
    b.text(x, y + s * 1.7, w, s * 1.7, "{{issuePlaceKh}} {{issuePlace}}, {{issueDate}}", { f: "Kantumruy Pro", s, c: valueColor, a: "center", fit: true, n: "Issued at" });
    b.text(x, y + s * 3.4, w, s * 1.7, "{{signerTitleKh}} · {{signerTitle}}", { f: "Kantumruy Pro", s, b: true, c: labelColor, a: "center", fit: true, n: "Signer title" });
    const sy = y + s * 5.2;
    const sigH = clamp(h - s * 8, 60, 96);
    const st = clamp(sigH * 1.45, 90, 140);
    b.image(x + w * 0.04, sy + sigH / 2 - st / 2, st, st, "stamp", { n: "Stamp" });
    b.image(x + w * 0.22, sy, w * 0.7, sigH, "signature", { placeholder: valueColor });
    b.line(x + w * 0.12, sy + sigH + 4, x + w * 0.88, sy + sigH + 4, lineColor, 2);
    b.text(x, sy + sigH + 10, w, s * 1.7, "{{signerName}}", { f: "Kantumruy Pro", s, b: true, c: valueColor, a: "center", fit: true, n: "Signer name" });
  }, design.width, design.height, lang);
}

/** Return the design in the requested data layout (classic = unchanged). */
export function applyLayout(design: CardDesign, layout: DataLayout, lang: Lang): CardDesign {
  if (layout === "bilingual") return { ...design, front: frontBilingual(design, lang), back: backBilingual(design, lang) };
  if (layout === "compact") return { ...design, front: frontCompact(design, lang) };
  return design;
}
