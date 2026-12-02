"use client";

import Konva from "konva";
import QRCode from "qrcode";
import { iconDataUrl } from "@/lib/icons";
import { fillPlaceholders } from "./fields";
import { ensureFonts } from "./fonts";
import { designFonts } from "./starters";
import type { CardBackground, CardData, CardDesign, CardElement, ImageElement, SideKey, TextElement } from "./types";

// ---------- images ----------

/** Cross-origin images are routed through our own proxy so canvas export isn't tainted. */
export function proxied(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("data:") || url.startsWith("blob:") || url.startsWith("/")) return url;
  if (typeof window !== "undefined" && url.startsWith(window.location.origin)) return url;
  return `/api/img?u=${encodeURIComponent(url)}`;
}

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

export function loadImage(url: string | null | undefined): Promise<HTMLImageElement | null> {
  const src = proxied(url);
  if (!src) return Promise.resolve(null);
  let p = imageCache.get(src);
  if (!p) {
    p = new Promise((resolve) => {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => {
        imageCache.delete(src);
        resolve(null);
      };
      img.src = src;
    });
    imageCache.set(src, p);
  }
  return p;
}

export function resolveImageUrl(el: ImageElement, data: CardData): string | null {
  if (el.binding === "photo") return data.photoUrl ?? null;
  if (el.binding === "logo") return data.logoUrl ?? null;
  return el.src ?? null;
}

const qrCache = new Map<string, Promise<string>>();
export function qrDataUrl(value: string, dark: string, light: string): Promise<string> {
  const key = `${value}|${dark}|${light}`;
  let p = qrCache.get(key);
  if (!p) {
    p = QRCode.toDataURL(value || " ", {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 600,
      color: { dark, light },
    });
    qrCache.set(key, p);
  }
  return p;
}

/** Placement of an image inside a box for cover / contain / fill. */
export function fitImage(
  img: { width: number; height: number },
  w: number,
  h: number,
  fit: "cover" | "contain" | "fill",
): { x: number; y: number; width: number; height: number; crop?: { x: number; y: number; width: number; height: number } } {
  if (fit === "fill" || !img.width || !img.height) return { x: 0, y: 0, width: w, height: h };
  const ir = img.width / img.height;
  const br = w / h;
  if (fit === "contain") {
    if (ir > br) {
      const hh = w / ir;
      return { x: 0, y: (h - hh) / 2, width: w, height: hh };
    }
    const ww = h * ir;
    return { x: (w - ww) / 2, y: 0, width: ww, height: h };
  }
  // cover → crop source
  if (ir > br) {
    const cw = img.height * br;
    return { x: 0, y: 0, width: w, height: h, crop: { x: (img.width - cw) / 2, y: 0, width: cw, height: img.height } };
  }
  const ch = img.width / br;
  return { x: 0, y: 0, width: w, height: h, crop: { x: 0, y: (img.height - ch) / 4, width: img.width, height: ch } };
}

// ---------- text ----------

let measureCtx: CanvasRenderingContext2D | null = null;
export function fittedFontSize(el: TextElement, text: string): number {
  if (!el.autoFit || typeof document === "undefined") return el.fontSize;
  measureCtx ??= document.createElement("canvas").getContext("2d");
  if (!measureCtx) return el.fontSize;
  const longest = text.split("\n").reduce((a, b) => (b.length > a.length ? b : a), "");
  let size = el.fontSize;
  while (size > 8) {
    measureCtx.font = `${el.fontStyle.replace("normal", "")} ${size}px "${el.fontFamily}"`.trim();
    const w = measureCtx.measureText(longest).width + el.letterSpacing * longest.length;
    if (w <= el.width) break;
    size -= 1;
  }
  return size;
}

export function textProps(el: TextElement, data: CardData) {
  const text = fillPlaceholders(el.text, data.fields);
  return {
    text,
    fontFamily: `"${el.fontFamily}", "Kantumruy Pro", sans-serif`,
    fontSize: fittedFontSize(el, text),
    fontStyle: el.fontStyle,
    fill: el.fill,
    align: el.align,
    verticalAlign: el.verticalAlign,
    lineHeight: el.lineHeight,
    letterSpacing: el.letterSpacing,
    width: el.width,
    height: el.height,
    wrap: "word" as const,
  };
}

// ---------- clip helpers ----------

export function roundedClip(w: number, h: number, r: number, circle?: boolean) {
  return (ctx: Konva.Context) => {
    ctx.beginPath();
    if (circle) {
      ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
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

// ---------- imperative renderer (export / thumbnails) ----------

async function buildBackground(bg: CardBackground, W: number, H: number, includeGuide: boolean): Promise<Konva.Node[]> {
  const nodes: Konva.Node[] = [new Konva.Rect({ x: 0, y: 0, width: W, height: H, fill: bg.color })];
  if (bg.imageUrl && (includeGuide || !bg.imageAsGuide)) {
    const img = await loadImage(bg.imageUrl);
    if (img) {
      const f = fitImage(img, W, H, bg.imageFit);
      nodes.push(new Konva.Image({ image: img, ...f, opacity: bg.imageAsGuide ? 0.5 : 1 }));
    }
  }
  return nodes;
}

async function buildElement(el: CardElement, data: CardData): Promise<Konva.Node | null> {
  if (el.hidden) return null;
  const common = { x: el.x, y: el.y, rotation: el.rotation, opacity: el.opacity };
  switch (el.type) {
    case "text":
      return new Konva.Text({ ...common, ...textProps(el, data) });
    case "rect":
      return new Konva.Rect({
        ...common,
        width: el.width,
        height: el.height,
        fill: el.fill,
        stroke: el.strokeWidth ? el.stroke : undefined,
        strokeWidth: el.strokeWidth || 0,
        cornerRadius: el.cornerRadius,
      });
    case "ellipse":
      return new Konva.Ellipse({
        ...common,
        x: el.x + el.width / 2,
        y: el.y + el.height / 2,
        radiusX: el.width / 2,
        radiusY: el.height / 2,
        fill: el.fill,
        stroke: el.strokeWidth ? el.stroke : undefined,
        strokeWidth: el.strokeWidth || 0,
      });
    case "line":
      return new Konva.Line({
        ...common,
        points: [0, 0, el.width, el.height],
        stroke: el.stroke,
        strokeWidth: el.strokeWidth,
        dash: el.dash ? [el.strokeWidth * 3, el.strokeWidth * 2] : undefined,
        lineCap: "round",
      });
    case "icon": {
      const img = await loadImage(iconDataUrl(el.icon, el.color, el.strokeWidth));
      return img ? new Konva.Image({ ...common, image: img, width: el.width, height: el.height }) : null;
    }
    case "qr": {
      if (!data.qrValue) return null;
      const img = await loadImage(await qrDataUrl(data.qrValue, el.fill, el.background));
      return img ? new Konva.Image({ ...common, image: img, width: el.width, height: el.height }) : null;
    }
    case "image": {
      const group = new Konva.Group({ clipFunc: roundedClip(el.width, el.height, el.cornerRadius, el.circle) });
      const img = await loadImage(resolveImageUrl(el, data));
      if (img) {
        group.add(new Konva.Image({ image: img, ...fitImage(img, el.width, el.height, el.fit) }));
      } else if (el.binding === "photo") {
        group.add(new Konva.Rect({ width: el.width, height: el.height, fill: "#e5e7eb" }));
      }
      const outer = new Konva.Group({ ...common });
      outer.add(group);
      if (el.strokeWidth && el.stroke) {
        const sw = el.strokeWidth;
        outer.add(
          el.circle
            ? new Konva.Ellipse({ x: el.width / 2, y: el.height / 2, radiusX: el.width / 2 - sw / 2, radiusY: el.height / 2 - sw / 2, stroke: el.stroke, strokeWidth: sw })
            : new Konva.Rect({ x: sw / 2, y: sw / 2, width: el.width - sw, height: el.height - sw, cornerRadius: el.cornerRadius, stroke: el.stroke, strokeWidth: sw }),
        );
      }
      return outer;
    }
  }
}

export interface RenderOptions {
  pixelRatio?: number;
  includeGuide?: boolean;
  /** Keep rounded corners transparent (PNG). PDFs usually want square corners. */
  roundCorners?: boolean;
  mimeType?: "image/png" | "image/jpeg";
  quality?: number;
}

export async function renderSide(
  design: CardDesign,
  sideKey: SideKey,
  data: CardData,
  opts: RenderOptions = {},
): Promise<string> {
  await ensureFonts(designFonts(design));
  const side = design[sideKey];
  const W = design.width;
  const H = design.height;
  const container = document.createElement("div");
  const stage = new Konva.Stage({ container, width: W, height: H });
  const layer = new Konva.Layer();
  stage.add(layer);

  const root = new Konva.Group(
    opts.roundCorners !== false && side.background.borderRadius
      ? { clipFunc: roundedClip(W, H, side.background.borderRadius) }
      : {},
  );
  layer.add(root);
  for (const n of await buildBackground(side.background, W, H, !!opts.includeGuide)) root.add(n as Konva.Shape);
  for (const el of side.elements) {
    const n = await buildElement(el, data);
    if (n) root.add(n as Konva.Shape);
  }
  if (side.background.borderWidth) {
    const bw = side.background.borderWidth;
    root.add(
      new Konva.Rect({
        x: bw / 2,
        y: bw / 2,
        width: W - bw,
        height: H - bw,
        stroke: side.background.borderColor,
        strokeWidth: bw,
        cornerRadius: side.background.borderRadius,
      }),
    );
  }
  layer.draw();
  const url = stage.toDataURL({
    pixelRatio: opts.pixelRatio ?? 1,
    mimeType: opts.mimeType ?? "image/png",
    quality: opts.quality ?? 0.95,
  });
  stage.destroy();
  return url;
}
