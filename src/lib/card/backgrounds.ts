// 20 card background styles. Each builds decorative shapes in card coordinates
// (works for landscape and portrait) and is applied under the user's content.
import { areaBottom, areaLeft, areaRight, areaTop, Builder, curve, hexPts, poly, type Pt } from "./kit";
import type { CardElement } from "./types";

export interface BgResult {
  color: string;
  els: CardElement[];
}

export interface BgStyle {
  id: string;
  km: string;
  en: string;
  dark?: boolean; // dark background → use light text
  build: (W: number, H: number) => BgResult;
}

const r = (n: number) => Math.round(n * 10) / 10;

function make(W: number, H: number, color: string, draw: (b: Builder, s: number) => void): BgResult {
  const b = new Builder(W, H, "en");
  draw(b, Math.min(W, H));
  return { color, els: b.els.map((e, i) => ({ ...e, deco: "bg" as const, locked: true, name: `Background ${i + 1}` })) };
}

/** Many small circles in one path (dot patterns). */
function dots(x0: number, y0: number, x1: number, y1: number, gap: number, rad: number): string {
  let d = "";
  for (let y = y0; y <= y1; y += gap)
    for (let x = x0; x <= x1; x += gap) d += `M ${r(x - rad)} ${r(y)} a ${r(rad)} ${r(rad)} 0 1 0 ${r(rad * 2)} 0 a ${r(rad)} ${r(rad)} 0 1 0 ${r(-rad * 2)} 0 `;
  return d;
}

const line = (pts: Pt[]) => `M ${r(pts[0][0])} ${r(pts[0][1])}${curve(pts)}`;

export const BACKGROUNDS: BgStyle[] = [
  {
    id: "01", km: "រលកសមុទ្រ", en: "Ocean waves",
    build: (W, H) => make(W, H, "#ffffff", (b) => {
      b.path(areaTop(W, [[0, H * 0.25], [W * 0.35, H * 0.18], [W * 0.7, H * 0.27], [W, H * 0.15]]), "#7dd3fc");
      b.path(areaTop(W, [[0, H * 0.21], [W * 0.35, H * 0.14], [W * 0.7, H * 0.23], [W, H * 0.11]]), "#0ea5e9", { gradient: "#1e40af" });
      b.path(areaBottom(W, H, [[0, H * 0.9], [W * 0.4, H * 0.95], [W * 0.75, H * 0.87], [W, H * 0.92]]), "#1e40af", { gradient: "#0ea5e9" });
    }),
  },
  {
    id: "02", km: "ថ្ងៃលិច", en: "Sunset",
    build: (W, H) => make(W, H, "#fffaf5", (b, s) => {
      b.path(areaTop(W, [[0, H * 0.4], [W * 0.5, H * 0.32], [W, H * 0.44]]), "#f97316", { gradient: "#db2777" });
      b.ellipse(W * 0.72, -s * 0.12, s * 0.42, s * 0.42, "#ffffff", { opacity: 0.18 });
      b.rect(0, H - H * 0.025, W, H * 0.025, "#db2777", { gradient: "#f97316", locked: true });
    }),
  },
  {
    id: "03", km: "ព្រៃបៃតង", en: "Forest",
    build: (W, H) => make(W, H, "#ffffff", () => undefined),
  },
  {
    id: "04", km: "រាជវង្ស", en: "Royal frame", dark: true,
    build: (W, H) => make(W, H, "#18284f", (b, s) => {
      const g = "#d4a739";
      b.rect(s * 0.03, s * 0.03, W - s * 0.06, H - s * 0.06, "transparent", { stroke: g, sw: 3, locked: true });
      b.rect(s * 0.05, s * 0.05, W - s * 0.1, H - s * 0.1, "transparent", { stroke: g, sw: 1, locked: true });
      const c = s * 0.16;
      b.path(poly([[0, 0], [c, 0], [0, c]]), g);
      b.path(poly([[W, 0], [W - c, 0], [W, c]]), g);
      b.path(poly([[0, H], [c, H], [0, H - c]]), g);
      b.path(poly([[W, H], [W - c, H], [W, H - c]]), g);
    }),
  },
  {
    id: "05", km: "សាមញ្ញ", en: "Minimal stripe",
    build: (W, H) => make(W, H, "#ffffff", (b, s) => {
      b.rect(0, 0, s * 0.045, H, "#2563eb", { locked: true });
      b.rect(s * 0.045, 0, s * 0.012, H, "#93c5fd", { locked: true });
      b.rect(0, H - s * 0.03, W, s * 0.03, "#2563eb", { locked: true });
    }),
  },
  {
    id: "06", km: "ត្រីកោណ", en: "Geometric",
    build: (W, H) => make(W, H, "#ffffff", (b, s) => {
      const u = s * 0.22;
      b.path(poly([[W, 0], [W - u * 1.6, 0], [W, u * 1.4]]), "#0f766e");
      b.path(poly([[W - u * 1.6, 0], [W - u * 0.7, u * 0.8], [W - u * 2.4, 0]]), "#14b8a6");
      b.path(poly([[W, u * 1.4], [W - u * 0.7, u * 0.8], [W, u * 2.1]]), "#5eead4");
      b.path(poly([[0, H], [u * 1.5, H], [0, H - u * 1.2]]), "#0f766e");
      b.path(poly([[u * 1.5, H], [u * 0.6, H - u * 0.7], [u * 2.3, H]]), "#99f6e4");
    }),
  },
  {
    id: "07", km: "ចំណុចស្វាយ", en: "Purple dots",
    build: (W, H) => make(W, H, "#faf5ff", (b, s) => {
      b.path(dots(W * 0.55, H * 0.2, W - s * 0.03, H - s * 0.03, s * 0.055, s * 0.008), "#c4b5fd", { opacity: 0.8 });
      b.rect(0, 0, W, H * 0.12, "#7c3aed", { gradient: "#a855f7", locked: true });
    }),
  },
  {
    id: "08", km: "ឆ្នូតលឿង", en: "Caution stripes",
    build: (W, H) => make(W, H, "#fefce8", (b, s) => {
      const h = s * 0.07;
      const step = s * 0.09;
      for (const y0 of [0, H - h]) {
        b.rect(0, y0, W, h, "#facc15", { locked: true });
        let d = "";
        for (let x = -h; x < W + h; x += step) d += `${poly([[x, y0 + h], [x + step / 2, y0 + h], [x + step / 2 + h, y0], [x + h, y0]])} `;
        b.path(d, "#18181b");
      }
    }),
  },
  {
    id: "09", km: "ពពុះពណ៌", en: "Pastel bubbles",
    build: (W, H) => make(W, H, "#fff7ed", (b, s) => {
      b.ellipse(-s * 0.15, -s * 0.15, s * 0.5, s * 0.5, "#fdba74", { opacity: 0.45 });
      b.ellipse(W - s * 0.3, -s * 0.1, s * 0.4, s * 0.4, "#f9a8d4", { opacity: 0.45 });
      b.ellipse(W - s * 0.45, H - s * 0.3, s * 0.6, s * 0.6, "#a5b4fc", { opacity: 0.4 });
      b.ellipse(s * 0.1, H - s * 0.2, s * 0.25, s * 0.25, "#86efac", { opacity: 0.45 });
    }),
  },
  {
    id: "10", km: "សំបុកឃ្មុំ", en: "Honeycomb",
    build: (W, H) => make(W, H, "#fffbeb", (b, s) => {
      const hw = s * 0.11;
      const hh = hw * 1.15;
      let d = "";
      for (let row = 0, y = -hh / 2; y < H + hh; row++, y += hh * 0.75)
        for (let x = W * 0.5 + (row % 2 ? hw / 2 : 0); x < W + hw; x += hw) d += `${poly(hexPts(x, y, hw * 0.92, hh * 0.92))} `;
      b.path(d, "transparent", { stroke: "#f59e0b", sw: 2, opacity: 0.45 });
      b.rect(0, 0, W, s * 0.05, "#f59e0b", { locked: true });
    }),
  },
  {
    id: "11", km: "សាជីវកម្ម", en: "Corporate split",
    build: (W, H) => make(W, H, "#ffffff", (b, s) => {
      if (W >= H) {
        b.rect(0, 0, W * 0.36, H, "#1f2937", { locked: true });
        b.rect(W * 0.36, 0, s * 0.02, H, "#dc2626", { locked: true });
      } else {
        b.rect(0, 0, W, H * 0.4, "#1f2937", { locked: true });
        b.rect(0, H * 0.4, W, s * 0.02, "#dc2626", { locked: true });
      }
    }),
  },
  {
    id: "12", km: "ពណ៌ស្រទន់", en: "Soft blobs",
    build: (W, H) => make(W, H, "#f0fdfa", (b) => {
      b.path(areaLeft(H, [[W * 0.42, 0], [W * 0.3, H * 0.2], [W * 0.12, H * 0.35], [0, H * 0.45]]), "#ddd6fe");
      b.path(areaRight(W, H, [[W, H * 0.5], [W * 0.82, H * 0.62], [W * 0.75, H * 0.85], [W * 0.55, H]]), "#99f6e4");
    }),
  },
  {
    id: "13", km: "ពន្លឺស្វាយ", en: "Gradient glow", dark: true,
    build: (W, H) => make(W, H, "#3b0764", (b, s) => {
      b.rect(0, 0, W, H, "#6d28d9", { gradient: "#2563eb", angle: 35, locked: true });
      b.ellipse(W * 0.6, -s * 0.3, s * 0.8, s * 0.8, "#ffffff", { opacity: 0.1 });
      b.ellipse(-s * 0.2, H - s * 0.4, s * 0.6, s * 0.6, "#ffffff", { opacity: 0.08 });
    }),
  },
  {
    id: "14", km: "ខ្សែបូក្រហម", en: "Ribbon",
    build: (W, H) => make(W, H, "#ffffff", (b, s) => {
      b.path(poly([[0, s * 0.42], [s * 0.42, 0], [s * 0.6, 0], [0, s * 0.6]]), "#dc2626");
      b.path(poly([[0, s * 0.65], [s * 0.65, 0], [s * 0.7, 0], [0, s * 0.7]]), "#f59e0b");
      b.path(poly([[W, H - s * 0.3], [W - s * 0.3, H], [W - s * 0.42, H], [W, H - s * 0.42]]), "#dc2626");
    }),
  },
  {
    id: "15", km: "សញ្ញាព្រួញ", en: "Chevrons",
    build: (W, H) => make(W, H, "#ffffff", (b, s) => {
      const t = s * 0.05;
      const dip = s * 0.12;
      ["#fdba74", "#fb923c", "#ea580c"].forEach((c, k) => {
        const y = H - s * 0.32 + k * t * 1.6;
        b.path(poly([[0, y], [W / 2, y + dip], [W, y], [W, y + t], [W / 2, y + dip + t], [0, y + t]]), c);
      });
      b.path(poly([[0, H - s * 0.32 + t * 4.8], [W / 2, H - s * 0.32 + t * 4.8 + dip], [W, H - s * 0.32 + t * 4.8], [W, H], [0, H]]), "#ea580c");
    }),
  },
  {
    id: "16", km: "ភ្នំ", en: "Mountains",
    build: (W, H) => make(W, H, "#f8fafc", (b, s) => {
      b.ellipse(W * 0.75, H * 0.52, s * 0.16, s * 0.16, "#fde68a");
      b.path(poly([[0, H], [0, H * 0.72], [W * 0.18, H * 0.6], [W * 0.38, H * 0.74], [W * 0.6, H * 0.56], [W * 0.82, H * 0.7], [W, H * 0.6], [W, H]]), "#cbd5e1");
      b.path(poly([[0, H], [0, H * 0.82], [W * 0.25, H * 0.7], [W * 0.5, H * 0.84], [W * 0.72, H * 0.72], [W, H * 0.82], [W, H]]), "#94a3b8");
      b.path(poly([[0, H], [0, H * 0.92], [W * 0.3, H * 0.84], [W * 0.62, H * 0.93], [W * 0.85, H * 0.86], [W, H * 0.92], [W, H]]), "#475569");
    }),
  },
  {
    id: "17", km: "បច្ចេកវិទ្យា", en: "Tech grid", dark: true,
    build: (W, H) => make(W, H, "#0b1220", (b, s) => {
      const g = s * 0.08;
      let d = "";
      for (let x = 0; x <= W; x += g) d += `M ${r(x)} 0 L ${r(x)} ${H} `;
      for (let y = 0; y <= H; y += g) d += `M 0 ${r(y)} L ${W} ${r(y)} `;
      b.path(d, "transparent", { stroke: "#22d3ee", sw: 1, opacity: 0.14 });
      b.ellipse(W - s * 0.35, -s * 0.2, s * 0.6, s * 0.6, "#22d3ee", { opacity: 0.12 });
      b.rect(0, H - s * 0.015, W, s * 0.015, "#22d3ee", { locked: true });
    }),
  },
  {
    id: "18", km: "ផ្កាឈូក", en: "Lotus arcs",
    build: (W, H) => make(W, H, "#fdf6e3", (b, s) => {
      [0.9, 0.72, 0.56, 0.42].forEach((k, i) =>
        b.ellipse(W - s * k * 0.55, H - s * k * 0.55, s * k * 1.1, s * k * 1.1, "transparent", { stroke: i % 2 ? "#c9a227" : "#7f1d2d", sw: i % 2 ? 2 : 4, opacity: 0.6 }),
      );
      b.rect(0, 0, W, s * 0.06, "#7f1d2d", { locked: true });
      b.rect(0, s * 0.06, W, s * 0.012, "#c9a227", { locked: true });
    }),
  },
  {
    id: "19", km: "ខ្សែរលក", en: "Flowing lines",
    build: (W, H) => make(W, H, "#f0fdf4", (b) => {
      ["#86efac", "#4ade80", "#22c55e", "#15803d"].forEach((c, k) => {
        const y = H * (0.7 + k * 0.06);
        b.path(line([[0, y], [W * 0.3, y - H * 0.08], [W * 0.65, y + H * 0.06], [W, y - H * 0.04]]), "transparent", { stroke: c, sw: 4 + k });
      });
    }),
  },
  {
    id: "20", km: "កាបូនខ្មៅ", en: "Carbon & gold", dark: true,
    build: (W, H) => make(W, H, "#111111", (b, s) => {
      const g = s * 0.035;
      let d = "";
      for (let x = -H; x < W; x += g) d += `M ${r(x)} ${H} L ${r(x + H)} 0 `;
      b.path(d, "transparent", { stroke: "#ffffff", sw: 1, opacity: 0.06 });
      b.rect(0, 0, W, s * 0.012, "#d4af37", { locked: true });
      b.rect(0, H - s * 0.05, W, s * 0.05, "#d4af37", { gradient: "#f5e08a", locked: true });
    }),
  },
];

// Style 03 (Forest) – defined after the list for readability.
BACKGROUNDS[2].build = (W, H) =>
  make(W, H, "#ffffff", (b) => {
    b.path(poly([[0, 0], [W * 0.32, 0], [0, H * 0.28]]), "#bbf7d0");
    b.path(poly([[W * 0.5, H], [W, H * 0.3], [W, H * 0.55], [W * 0.72, H]]), "#22c55e");
    b.path(poly([[W * 0.72, H], [W, H * 0.55], [W, H]]), "#14532d");
  });

export function buildBackground(id: string, W: number, H: number): BgResult | null {
  return BACKGROUNDS.find((b) => b.id === id)?.build(W, H) ?? null;
}
