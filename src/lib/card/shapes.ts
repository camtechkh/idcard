"use client";

import type Konva from "konva";
import JsBarcode from "jsbarcode";
import type { ClipShape, ImageElement } from "./types";

export function clipShapeOf(el: ImageElement): ClipShape {
  return el.clipShape ?? (el.circle ? "circle" : "rect");
}

/** Flat-top hexagon touching all four sides of the w×h box. */
export function hexagonPoints(w: number, h: number, inset = 0): number[] {
  const i = inset;
  return [w * 0.25 + i * 0.5, i, w * 0.75 - i * 0.5, i, w - i, h / 2, w * 0.75 - i * 0.5, h - i, w * 0.25 + i * 0.5, h - i, i, h / 2];
}

export function shapeClip(shape: ClipShape, w: number, h: number, r: number) {
  return (ctx: Konva.Context) => {
    ctx.beginPath();
    if (shape === "circle") {
      ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    } else if (shape === "hexagon") {
      const p = hexagonPoints(w, h);
      ctx.moveTo(p[0], p[1]);
      for (let k = 2; k < p.length; k += 2) ctx.lineTo(p[k], p[k + 1]);
    } else {
      const rr = Math.max(0, Math.min(r, w / 2, h / 2));
      ctx.moveTo(rr, 0);
      ctx.arcTo(w, 0, w, h, rr);
      ctx.arcTo(w, h, 0, h, rr);
      ctx.arcTo(0, h, 0, 0, rr);
      ctx.arcTo(0, 0, w, 0, rr);
    }
    ctx.closePath();
  };
}

/** Konva props for a linear gradient across a w×h box at `angle` degrees (0 = left→right). */
export function gradientProps(from: string, to: string | undefined, w: number, h: number, angle = 0): Record<string, unknown> {
  if (!to) return { fill: from };
  const a = (angle * Math.PI) / 180;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const len = Math.abs(w * dx) + Math.abs(h * dy);
  const cx = w / 2;
  const cy = h / 2;
  return {
    fillLinearGradientStartPoint: { x: cx - (dx * len) / 2, y: cy - (dy * len) / 2 },
    fillLinearGradientEndPoint: { x: cx + (dx * len) / 2, y: cy + (dy * len) / 2 },
    fillLinearGradientColorStops: [0, from, 1, to],
  };
}

/** Diamond mark used when a company has not uploaded a logo yet. */
export function diamondPoints(w: number, h: number): number[] {
  const s = Math.min(w, h) * 0.3;
  return [w / 2, h / 2 - s, w / 2 + s, h / 2, w / 2, h / 2 + s, w / 2 - s, h / 2];
}

const barcodeCache = new Map<string, string>();
/** CODE128 barcode as an SVG data URL. */
export function barcodeDataUrl(value: string, color: string, background: string, showText = false): string | null {
  if (!value || typeof document === "undefined") return null;
  const key = `${value}|${color}|${background}|${showText}`;
  const hit = barcodeCache.get(key);
  if (hit) return hit;
  try {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    JsBarcode(svg, value, {
      format: "CODE128",
      displayValue: showText,
      margin: 0,
      height: 100,
      width: 2,
      lineColor: color,
      background,
      font: "monospace",
      fontSize: 18,
    });
    const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    barcodeCache.set(key, url);
    return url;
  } catch {
    return null;
  }
}
