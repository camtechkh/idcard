import { nanoid } from "nanoid";
import type { CardDesign, CardElement, CardSide, TextElement } from "./types";
import { mmToPx } from "./types";

const id = () => nanoid(8);

const base = { rotation: 0, opacity: 1 };

function text(p: Partial<TextElement> & Pick<TextElement, "x" | "y" | "width" | "height" | "text">): TextElement {
  return {
    id: id(),
    type: "text",
    fontFamily: "Kantumruy Pro",
    fontSize: 36,
    fontStyle: "normal",
    fill: "#111827",
    align: "left",
    verticalAlign: "middle",
    lineHeight: 1.2,
    letterSpacing: 0,
    ...base,
    ...p,
  };
}

function side(color: string, elements: CardElement[] = []): CardSide {
  return {
    background: { color, imageFit: "cover", borderColor: "#e5e7eb", borderWidth: 0, borderRadius: 24 },
    elements,
  };
}

export const CARD_SIZES = [
  { key: "cr80-l", label: "CR80 ផ្តេក (85.6×54mm)", widthMm: 85.6, heightMm: 54 },
  { key: "cr80-p", label: "CR80 បញ្ឈរ (54×85.6mm)", widthMm: 54, heightMm: 85.6 },
  { key: "a7-p", label: "A7 បញ្ឈរ (74×105mm)", widthMm: 74, heightMm: 105 },
];

export function blankDesign(widthMm = 85.6, heightMm = 54): CardDesign {
  return { version: 1, width: mmToPx(widthMm), height: mmToPx(heightMm), front: side("#ffffff"), back: side("#ffffff") };
}

export function starterLandscape(primary = "#1d4ed8"): CardDesign {
  const W = mmToPx(85.6);
  const H = mmToPx(54);
  return {
    version: 1,
    width: W,
    height: H,
    front: side("#ffffff", [
      { id: id(), type: "rect", name: "Header", x: 0, y: 0, width: W, height: 150, fill: primary, cornerRadius: 0, ...base },
      { id: id(), type: "image", name: "Logo", binding: "logo", fit: "contain", cornerRadius: 0, x: 36, y: 25, width: 100, height: 100, ...base },
      text({ name: "Company KH", x: 155, y: 22, width: 820, height: 60, text: "{{companyNameKh}}", fontFamily: "Moul", fontSize: 34, fill: "#ffffff" }),
      text({ name: "Company EN", x: 155, y: 82, width: 820, height: 48, text: "{{companyName}}", fontSize: 30, fontStyle: "bold", fill: "#dbeafe" }),
      { id: id(), type: "image", name: "Photo", binding: "photo", fit: "cover", cornerRadius: 16, stroke: primary, strokeWidth: 6, x: 50, y: 190, width: 250, height: 310, ...base },
      text({ name: "Name KH", x: 340, y: 195, width: 640, height: 70, text: "{{nameKh}}", fontFamily: "Moul", fontSize: 44, fill: primary, autoFit: true }),
      text({ name: "Name EN", x: 340, y: 265, width: 640, height: 60, text: "{{nameEn}}", fontSize: 40, fontStyle: "bold", autoFit: true }),
      text({ name: "Position", x: 340, y: 335, width: 640, height: 50, text: "{{position}}", fontSize: 32, fill: "#374151" }),
      text({ name: "Department", x: 340, y: 385, width: 640, height: 50, text: "{{departmentKh}}", fontSize: 30, fill: "#6b7280" }),
      { id: id(), type: "rect", name: "ID pill", x: 340, y: 450, width: 360, height: 60, fill: "#eff6ff", cornerRadius: 30, ...base },
      text({ name: "ID", x: 340, y: 450, width: 360, height: 60, text: "ID: {{employeeCode}}", fontSize: 30, fontStyle: "bold", fill: primary, align: "center" }),
      { id: id(), type: "rect", name: "Footer", x: 0, y: H - 40, width: W, height: 40, fill: primary, cornerRadius: 0, ...base },
    ]),
    back: side("#ffffff", [
      { id: id(), type: "rect", name: "Top bar", x: 0, y: 0, width: W, height: 24, fill: primary, cornerRadius: 0, ...base },
      text({ name: "Title", x: 50, y: 60, width: 560, height: 60, text: "{{companyNameKh}}", fontFamily: "Moul", fontSize: 32, fill: primary }),
      { id: id(), type: "icon", icon: "map-pin", color: primary, strokeWidth: 2, x: 50, y: 160, width: 44, height: 44, ...base },
      text({ x: 110, y: 150, width: 500, height: 64, text: "{{address}}", fontSize: 26, verticalAlign: "middle" }),
      { id: id(), type: "icon", icon: "phone", color: primary, strokeWidth: 2, x: 50, y: 240, width: 44, height: 44, ...base },
      text({ x: 110, y: 230, width: 500, height: 64, text: "{{phone}}", fontSize: 28 }),
      { id: id(), type: "icon", icon: "calendar", color: primary, strokeWidth: 2, x: 50, y: 320, width: 44, height: 44, ...base },
      text({ x: 110, y: 310, width: 500, height: 64, text: "Valid until: {{expiryDate}}", fontSize: 28 }),
      text({ name: "Notice", x: 50, y: 440, width: 580, height: 110, text: "ប័ណ្ណនេះជាកម្មសិទ្ធិរបស់ក្រុមហ៊ុន។ បើរើសបាន សូមប្រគល់ជូនវិញ។\nIf found, please return to the company.", fontSize: 22, fill: "#6b7280", lineHeight: 1.4, verticalAlign: "top" }),
      { id: id(), type: "qr", name: "QR", fill: "#111827", background: "#ffffff", x: 660, y: 120, width: 300, height: 300, ...base },
      text({ x: 640, y: 430, width: 340, height: 40, text: "Scan to verify", fontSize: 24, fill: "#6b7280", align: "center" }),
      { id: id(), type: "rect", name: "Bottom bar", x: 0, y: H - 24, width: W, height: 24, fill: primary, cornerRadius: 0, ...base },
    ]),
  };
}

export function starterPortrait(primary = "#0f766e"): CardDesign {
  const W = mmToPx(54);
  const H = mmToPx(85.6);
  return {
    version: 1,
    width: W,
    height: H,
    front: side("#ffffff", [
      { id: id(), type: "ellipse", name: "Header blob", x: -120, y: -380, width: W + 240, height: 700, fill: primary, ...base },
      { id: id(), type: "image", name: "Logo", binding: "logo", fit: "contain", cornerRadius: 0, x: W / 2 - 50, y: 30, width: 100, height: 100, ...base },
      text({ x: 20, y: 140, width: W - 40, height: 50, text: "{{companyNameKh}}", fontFamily: "Moul", fontSize: 28, fill: "#ffffff", align: "center" }),
      { id: id(), type: "image", name: "Photo", binding: "photo", fit: "cover", cornerRadius: 0, circle: true, stroke: "#ffffff", strokeWidth: 12, x: W / 2 - 160, y: 220, width: 320, height: 320, ...base },
      text({ name: "Name KH", x: 30, y: 570, width: W - 60, height: 70, text: "{{nameKh}}", fontFamily: "Moul", fontSize: 40, fill: primary, align: "center", autoFit: true }),
      text({ name: "Name EN", x: 30, y: 640, width: W - 60, height: 56, text: "{{nameEn}}", fontSize: 36, fontStyle: "bold", align: "center", autoFit: true }),
      text({ name: "Position", x: 30, y: 700, width: W - 60, height: 50, text: "{{position}}", fontSize: 30, fill: "#374151", align: "center" }),
      { id: id(), type: "line", x: 160, y: 775, width: W - 320, height: 0, stroke: primary, strokeWidth: 4, ...base },
      text({ x: 30, y: 800, width: W - 60, height: 50, text: "ID: {{employeeCode}}", fontSize: 32, fontStyle: "bold", fill: primary, align: "center" }),
      text({ x: 30, y: 855, width: W - 60, height: 46, text: "{{departmentKh}}", fontSize: 28, fill: "#6b7280", align: "center" }),
      { id: id(), type: "rect", name: "Footer", x: 0, y: H - 60, width: W, height: 60, fill: primary, cornerRadius: 0, ...base },
    ]),
    back: side("#f8fafc", [
      { id: id(), type: "rect", x: 0, y: 0, width: W, height: 30, fill: primary, cornerRadius: 0, ...base },
      text({ x: 30, y: 80, width: W - 60, height: 60, text: "{{companyName}}", fontSize: 34, fontStyle: "bold", fill: primary, align: "center" }),
      { id: id(), type: "qr", fill: "#111827", background: "#ffffff", x: W / 2 - 170, y: 180, width: 340, height: 340, ...base },
      text({ x: 30, y: 540, width: W - 60, height: 40, text: "Scan to verify / ស្កេនដើម្បីផ្ទៀងផ្ទាត់", fontSize: 22, fill: "#6b7280", align: "center" }),
      text({ x: 40, y: 620, width: W - 80, height: 50, text: "Valid until: {{expiryDate}}", fontSize: 28, align: "center" }),
      text({ x: 40, y: 700, width: W - 80, height: 200, text: "ប័ណ្ណនេះជាកម្មសិទ្ធិរបស់ក្រុមហ៊ុន។ បើរើសបាន សូមប្រគល់ជូនវិញ។\n{{address}}\n{{phone}}", fontSize: 22, fill: "#6b7280", align: "center", lineHeight: 1.5, verticalAlign: "top" }),
      { id: id(), type: "rect", x: 0, y: H - 30, width: W, height: 30, fill: primary, cornerRadius: 0, ...base },
    ]),
  };
}

/** Collect every font family used by a design. */
export function designFonts(d: CardDesign): string[] {
  return [...d.front.elements, ...d.back.elements]
    .filter((e): e is TextElement => e.type === "text")
    .map((e) => e.fontFamily);
}
