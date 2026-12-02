"use client";

import { jsPDF } from "jspdf";
import JSZip from "jszip";
import { DESIGN_DPI, type CardData, type CardDesign, type SideKey } from "./types";
import { renderSide } from "./render";

export interface ExportJob {
  design: CardDesign;
  widthMm: number;
  heightMm: number;
  items: { fileBase: string; data: CardData }[];
  sides: SideKey[];
  dpi: number;
  roundCorners: boolean;
  onProgress?: (done: number, total: number) => void;
}

function dataUrlToBlob(url: string): Blob {
  const [head, b64] = url.split(",");
  const mime = head.match(/data:(.*?);/)?.[1] ?? "image/png";
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

export function downloadBlob(blob: Blob, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export function safeName(s: string) {
  return s.replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, "_").slice(0, 80) || "card";
}

const ratio = (dpi: number) => dpi / DESIGN_DPI;

async function renderAll(job: ExportJob, mime: "image/png" | "image/jpeg", roundCorners: boolean) {
  const total = job.items.length * job.sides.length;
  let done = 0;
  const out: { fileBase: string; side: SideKey; url: string }[] = [];
  for (const item of job.items) {
    for (const side of job.sides) {
      const url = await renderSide(job.design, side, item.data, { pixelRatio: ratio(job.dpi), mimeType: mime, quality: 0.92, roundCorners });
      out.push({ fileBase: item.fileBase, side, url });
      job.onProgress?.(++done, total);
    }
  }
  return out;
}

/** Single PNG (one card, one side) or a ZIP of PNGs otherwise. */
export async function exportPng(job: ExportJob, zipName = "id-cards.zip") {
  const images = await renderAll(job, "image/png", job.roundCorners);
  if (images.length === 1) {
    downloadBlob(dataUrlToBlob(images[0].url), `${images[0].fileBase}_${images[0].side}.png`);
    return;
  }
  const zip = new JSZip();
  for (const img of images) zip.file(`${img.fileBase}_${img.side}.png`, img.url.split(",")[1], { base64: true });
  downloadBlob(await zip.generateAsync({ type: "blob" }), zipName);
}

/** PDF where every page is exactly one card (front, back, next employee…). */
export async function exportCardPdf(job: ExportJob, filename = "id-cards.pdf") {
  const images = await renderAll(job, "image/jpeg", false);
  const orient = job.widthMm >= job.heightMm ? "landscape" : "portrait";
  const pdf = new jsPDF({ unit: "mm", format: [job.widthMm, job.heightMm], orientation: orient, compress: true });
  images.forEach((img, i) => {
    if (i > 0) pdf.addPage([job.widthMm, job.heightMm], orient);
    pdf.addImage(img.url, "JPEG", 0, 0, job.widthMm, job.heightMm, undefined, "FAST");
  });
  pdf.save(filename);
}

/**
 * A4 print sheet: as many cards as fit per page with crop marks. When both sides
 * are selected, each fronts page is followed by a backs page mirrored left↔right
 * so it lines up for duplex (long-edge) printing.
 */
export async function exportA4Sheet(job: ExportJob, opts: { gapMm?: number; autoPrint?: boolean; filename?: string } = {}) {
  const gap = opts.gapMm ?? 4;
  const PAGE_W = 210;
  const PAGE_H = 297;
  const MIN_MARGIN = 8;
  const cols = Math.max(1, Math.floor((PAGE_W - 2 * MIN_MARGIN + gap) / (job.widthMm + gap)));
  const rows = Math.max(1, Math.floor((PAGE_H - 2 * MIN_MARGIN + gap) / (job.heightMm + gap)));
  const perPage = cols * rows;
  const mx = (PAGE_W - (cols * job.widthMm + (cols - 1) * gap)) / 2;
  const my = (PAGE_H - (rows * job.heightMm + (rows - 1) * gap)) / 2;

  const images = await renderAll(job, "image/jpeg", false);
  const bySide = (s: SideKey) => images.filter((i) => i.side === s);
  const fronts = job.sides.includes("front") ? bySide("front") : [];
  const backs = job.sides.includes("back") ? bySide("back") : [];
  const primary = fronts.length ? fronts : backs;

  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
  let first = true;

  function cropMarks(x: number, y: number) {
    const L = 3;
    pdf.setDrawColor(150);
    pdf.setLineWidth(0.1);
    const { widthMm: w, heightMm: h } = job;
    for (const [cx, cy, dx, dy] of [
      [x, y, -1, -1],
      [x + w, y, 1, -1],
      [x, y + h, -1, 1],
      [x + w, y + h, 1, 1],
    ] as const) {
      pdf.line(cx + dx * 0.8, cy, cx + dx * (0.8 + L), cy);
      pdf.line(cx, cy + dy * 0.8, cx, cy + dy * (0.8 + L));
    }
  }

  function page(list: typeof images, mirror: boolean) {
    if (!first) pdf.addPage("a4", "portrait");
    first = false;
    list.forEach((img, i) => {
      const r = Math.floor(i / cols);
      let c = i % cols;
      if (mirror) c = cols - 1 - c;
      const x = mx + c * (job.widthMm + gap);
      const y = my + r * (job.heightMm + gap);
      pdf.addImage(img.url, "JPEG", x, y, job.widthMm, job.heightMm, undefined, "FAST");
      cropMarks(x, y);
    });
  }

  for (let p = 0; p < primary.length; p += perPage) {
    page(primary.slice(p, p + perPage), false);
    if (fronts.length && backs.length) page(backs.slice(p, p + perPage), true);
  }

  const filename = opts.filename ?? "id-cards-a4.pdf";
  if (opts.autoPrint) {
    pdf.autoPrint();
    window.open(pdf.output("bloburl"), "_blank");
  } else {
    pdf.save(filename);
  }
  return { cols, rows, pages: pdf.getNumberOfPages() };
}
