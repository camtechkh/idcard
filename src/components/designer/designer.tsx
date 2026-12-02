"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { nanoid } from "nanoid";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Braces,
  Circle,
  Eye,
  EyeOff,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Lock,
  Minus,
  QrCode,
  Redo2,
  Save,
  Smile,
  Square,
  Type,
  Undo2,
  Unlock,
  UserSquare,
  ZoomIn,
  ZoomOut,
  Building2,
  Magnet,
  Trash2,
  Barcode,
  PenLine,
  Hexagon,
  Shapes,
  SlidersHorizontal,
  Stamp,
} from "lucide-react";
import { saveTemplate } from "@/app/actions/templates";
import { uploadFile } from "@/components/image-upload";
import { CARD_FIELDS, employeeToCardData, sampleCardData, type CompanyInfo, type EmployeeDTO } from "@/lib/card/fields";
import { areaBottom, areaTop, diamondPts, hexPts, poly, starPts } from "@/lib/card/kit";
import { useI18n } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/messages";
import { ensureFonts } from "@/lib/card/fonts";
import { renderSide } from "@/lib/card/render";
import { CARD_SIZES, designFonts } from "@/lib/card/starters";
import { mmToPx, type CardBackground, type CardDesign, type CardElement, type SideKey } from "@/lib/card/types";
import { cn } from "@/lib/utils";
import { DesignCanvas } from "./canvas";
import { BackgroundProperties, ElementProperties, Section } from "./properties";
import { BackgroundPicker } from "./background-picker";
import { buildBackground } from "@/lib/card/backgrounds";
import { useHistory } from "./use-history";

type ShapeKind = "hexagon" | "triangle" | "diamond" | "star" | "waveTop" | "waveBottom";
const SHAPES: { key: ShapeKind; label: MessageKey }[] = [
  { key: "hexagon", label: "des.shape.hexagon" },
  { key: "triangle", label: "des.shape.triangle" },
  { key: "diamond", label: "des.shape.diamond" },
  { key: "star", label: "des.shape.star" },
  { key: "waveTop", label: "des.shape.waveTop" },
  { key: "waveBottom", label: "des.shape.waveBottom" },
];

interface Props {
  template: { id: string; name: string; widthMm: number; heightMm: number; design: CardDesign };
  employees: EmployeeDTO[];
  company: CompanyInfo;
}

const base = { rotation: 0, opacity: 1 };

export function Designer({ template, employees, company }: Props) {
  const { t, lang } = useI18n();
  const history = useHistory<CardDesign>(template.design);
  const design = history.value;
  const [name, setName] = useState(template.name);
  const [sizeMm, setSizeMm] = useState({ w: template.widthMm, h: template.heightMm });
  const [sideKey, setSideKey] = useState<SideKey>("front");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number | null>(null); // null → fit
  const [previewId, setPreviewId] = useState<string>("sample");
  const [rawText, setRawText] = useState(false);
  const [snap, setSnap] = useState(true);
  const [panel, setPanel] = useState<"props" | "layers">("props");
  const [panelOpen, setPanelOpen] = useState(false); // phone/tablet drawer
  const [saving, startSave] = useTransition();
  const [savedDesign, setSavedDesign] = useState<CardDesign>(template.design);
  const [savedName, setSavedName] = useState(template.name);
  const [message, setMessage] = useState("");
  const [fontsReady, setFontsReady] = useState(0);
  const clipboard = useRef<CardElement | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [wrapSize, setWrapSize] = useState({ w: 800, h: 600 });
  const imgInput = useRef<HTMLInputElement>(null);

  const side = design[sideKey];
  const selected = side.elements.find((e) => e.id === selectedId) ?? null;
  const dirty = design !== savedDesign || name !== savedName;

  // ---- preview data ----
  const data = useMemo(() => {
    const emp = employees.find((e) => e.id === previewId);
    if (emp) return employeeToCardData(emp, company);
    return sampleCardData(company);
  }, [previewId, employees, company]);

  // ---- fonts: re-render once fonts used by the design are loaded ----
  const fontKey = designFonts(design).sort().join("|");
  useEffect(() => {
    ensureFonts(fontKey.split("|").filter(Boolean)).then(() => setFontsReady((n) => n + 1));
  }, [fontKey]);

  // ---- fit-to-screen ----
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWrapSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const fitScale = Math.min((wrapSize.w - 80) / design.width, (wrapSize.h - 80) / design.height, 1.2);
  const scale = zoom ?? Math.max(0.1, fitScale);

  // ---- mutations ----
  const updateSide = useCallback(
    (fn: (s: CardDesign[SideKey]) => CardDesign[SideKey], commit = true) => {
      history.set((d) => ({ ...d, [sideKey]: fn(d[sideKey]) }), commit);
    },
    [history, sideKey],
  );

  const updateElement = useCallback(
    (id: string, patch: Partial<CardElement>, commit = true) => {
      updateSide((s) => ({ ...s, elements: s.elements.map((e) => (e.id === id ? ({ ...e, ...patch } as CardElement) : e)) }), commit);
    },
    [updateSide],
  );

  const updateBackground = (patch: Partial<CardBackground>, commit = true) =>
    updateSide((s) => ({ ...s, background: { ...s.background, ...patch } }), commit);

  function addElement(el: Omit<CardElement, "id" | "rotation" | "opacity"> & Partial<CardElement>) {
    const full = { ...base, id: nanoid(8), ...el } as CardElement;
    updateSide((s) => ({ ...s, elements: [...s.elements, full] }));
    setSelectedId(full.id);
    setPanel("props");
  }

  const center = (w: number, h: number) => ({ x: Math.round((design.width - w) / 2), y: Math.round((design.height - h) / 2), width: w, height: h });

  function addText(text = t("des.newText")) {
    addElement({
      type: "text",
      ...center(500, 70),
      text,
      fontFamily: "Kantumruy Pro",
      fontSize: 36,
      fontStyle: "normal",
      fill: "#111827",
      align: "left",
      verticalAlign: "middle",
      lineHeight: 1.2,
      letterSpacing: 0,
    } as CardElement);
  }

  const deleteSelected = useCallback(() => {
    if (!selectedId) return;
    updateSide((s) => ({ ...s, elements: s.elements.filter((e) => e.id !== selectedId) }));
    setSelectedId(null);
  }, [selectedId, updateSide]);

  const duplicate = useCallback(
    (el: CardElement | null) => {
      if (!el) return;
      const copy = { ...el, id: nanoid(8), x: el.x + 20, y: el.y + 20, locked: false } as CardElement;
      updateSide((s) => ({ ...s, elements: [...s.elements, copy] }));
      setSelectedId(copy.id);
    },
    [updateSide],
  );

  function move(id: string, dir: -1 | 1) {
    updateSide((s) => {
      const i = s.elements.findIndex((e) => e.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= s.elements.length) return s;
      const els = [...s.elements];
      [els[i], els[j]] = [els[j], els[i]];
      return { ...s, elements: els };
    });
  }

  function changeSize(wMm: number, hMm: number) {
    setSizeMm({ w: wMm, h: hMm });
    history.set((d) => ({ ...d, width: mmToPx(wMm), height: mmToPx(hMm) }));
  }

  async function addUploadedImage(file?: File) {
    if (!file) return;
    try {
      const url = await uploadFile(file, "assets");
      addElement({ type: "image", binding: "none", src: url, fit: "contain", cornerRadius: 0, ...center(300, 300) } as CardElement);
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  /** Apply (or remove) one of the 20 background styles under the existing content. */
  function applyBackground(id: string | null, both: boolean) {
    history.set((d) => {
      const apply = (s: CardDesign[SideKey]): CardDesign[SideKey] => {
        const rest = s.elements.filter((e) => e.deco !== "bg");
        if (!id) return { ...s, background: { ...s.background, color: "#ffffff" }, elements: rest };
        const bg = buildBackground(id, d.width, d.height);
        if (!bg) return s;
        const tagged = bg.els.map((e) => ({ ...e, name: `${e.name} · ${id}` }));
        return { ...s, background: { ...s.background, color: bg.color, imageUrl: undefined }, elements: [...tagged, ...rest] };
      };
      return both ? { ...d, front: apply(d.front), back: apply(d.back) } : { ...d, [sideKey]: apply(d[sideKey]) };
    });
    setSelectedId(null);
  }
  const currentBg = side.elements.find((e) => e.deco === "bg")?.name?.split(" · ").pop() ?? null;

  function addShape(kind: ShapeKind) {
    const W = design.width;
    const H = design.height;
    const color = "#1d4ed8";
    if (kind === "waveTop" || kind === "waveBottom") {
      const d =
        kind === "waveTop"
          ? areaTop(W, [[0, H * 0.28], [W * 0.35, H * 0.2], [W * 0.7, H * 0.3], [W, H * 0.18]])
          : areaBottom(W, H, [[0, H * 0.8], [W * 0.4, H * 0.88], [W * 0.75, H * 0.78], [W, H * 0.85]]);
      addElement({ type: "path", name: t(SHAPES.find((s) => s.key === kind)!.label), data: d, pathWidth: W, pathHeight: H, fill: color, x: 0, y: 0, width: W, height: H } as CardElement);
      return;
    }
    const S = 200;
    const pts =
      kind === "hexagon" ? hexPts(0, 0, S, S) : kind === "triangle" ? ([[S / 2, 0], [S, S], [0, S]] as [number, number][]) : kind === "diamond" ? diamondPts(S / 2, S / 2, S / 2) : starPts(S / 2, S / 2, S / 2);
    addElement({ type: "path", name: t(SHAPES.find((s) => s.key === kind)!.label), data: poly(pts), pathWidth: S, pathHeight: S, fill: color, ...center(S, S) } as CardElement);
  }

  // ---- save ----
  const save = useCallback(() => {
    startSave(async () => {
      try {
        const thumbnail = await renderSide(design, "front", data, {
          pixelRatio: 420 / Math.max(design.width, design.height),
          mimeType: "image/jpeg",
          quality: 0.8,
        });
        await saveTemplate(template.id, { name, design, thumbnail, widthMm: sizeMm.w, heightMm: sizeMm.h });
        setSavedDesign(design);
        setSavedName(name);
        setMessage(t("common.saved"));
      } catch (e) {
        setMessage(t("des.saveFailed", { e: (e as Error).message }));
      }
      setTimeout(() => setMessage(""), 2500);
    });
  }, [design, data, name, sizeMm, template.id, t]);

  // ---- keyboard ----
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) history.redo();
        else history.undo();
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        history.redo();
      } else if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      } else if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicate(selected);
      } else if (mod && e.key.toLowerCase() === "c" && selected) {
        clipboard.current = selected;
      } else if (mod && e.key.toLowerCase() === "v" && clipboard.current) {
        duplicate(clipboard.current);
      } else if ((e.key === "Delete" || e.key === "Backspace") && selected) {
        e.preventDefault();
        deleteSelected();
      } else if (e.key === "Escape") {
        setSelectedId(null);
      } else if (selected && !selected.locked && e.key.startsWith("Arrow")) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        updateElement(selected.id, { x: selected.x + dx, y: selected.y + dy });
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [history, save, duplicate, deleteSelected, selected, updateElement]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const sizeKey = CARD_SIZES.find((c) => c.widthMm === sizeMm.w && c.heightMm === sizeMm.h)?.key ?? "custom";

  const tool = "flex w-full flex-col items-center gap-1 rounded-lg px-1 py-2 text-[11px] text-slate-600 hover:bg-slate-100";

  return (
    <div className="flex h-screen flex-col bg-slate-100">
      {/* ---------- top bar ---------- */}
      <header className="flex h-14 shrink-0 items-center gap-1.5 overflow-x-auto border-b border-slate-200 bg-white px-2 sm:gap-3 sm:px-4">
        <Link href="/templates" className="rounded-md p-2 hover:bg-slate-100" title={t("common.back")}>
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-28 min-w-0 rounded-md border border-transparent px-2 py-1 font-semibold outline-none hover:border-slate-200 focus:border-brand sm:w-48 lg:w-64"
        />
        {dirty && <span className="hidden whitespace-nowrap text-sm text-amber-600 md:inline">{t("des.unsaved")}</span>}
        <div className="mx-1 hidden h-6 w-px bg-slate-200 sm:block" />
        <button className="rounded-md p-2 hover:bg-slate-100 disabled:opacity-30" disabled={!history.canUndo} onClick={history.undo} title={t("des.undo")}>
          <Undo2 className="h-4 w-4" />
        </button>
        <button className="rounded-md p-2 hover:bg-slate-100 disabled:opacity-30" disabled={!history.canRedo} onClick={history.redo} title={t("des.redo")}>
          <Redo2 className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(["front", "back"] as const).map((k) => (
            <button
              key={k}
              onClick={() => {
                setSideKey(k);
                setSelectedId(null);
              }}
              className={cn("whitespace-nowrap rounded-md px-2 py-1 text-sm sm:px-3", sideKey === k ? "bg-white font-semibold shadow-sm" : "text-slate-500")}
            >
              {k === "front" ? t("des.front") : t("des.back")}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-sm text-slate-500">
            <span className="hidden whitespace-nowrap xl:inline">{t("des.previewWith")}</span>
            <select className="h-9 w-28 rounded-md border border-slate-300 px-2 text-sm sm:w-44" value={previewId} onChange={(e) => setPreviewId(e.target.value)}>
              <option value="sample">{t("des.sample")}</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.employeeCode} · {e.nameEn}
                </option>
              ))}
            </select>
          </label>
          <button
            onClick={() => setRawText((r) => !r)}
            className={cn("hidden h-9 items-center gap-1 rounded-md border px-2 text-sm sm:flex", rawText ? "border-brand bg-brand/10 text-brand" : "border-slate-300")}
            title={t("des.fieldsTip")}
          >
            <Braces className="h-3.5 w-3.5" /> Fields
          </button>
          {message && <span className="hidden whitespace-nowrap text-sm text-emerald-700 md:inline">{message}</span>}
          <button
            onClick={() => setPanelOpen((o) => !o)}
            className={cn("flex h-9 items-center gap-1 rounded-md border px-2 text-sm lg:hidden", selected || panelOpen ? "border-brand bg-brand/10 text-brand" : "border-slate-300")}
            title={t("des.props")}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="flex h-9 shrink-0 items-center gap-2 rounded-[var(--r-btn)] bg-brand px-3 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60 sm:px-4"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} <span className="hidden sm:inline">{t("common.save")}</span>
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* ---------- left tools ---------- */}
        <aside className="flex w-16 shrink-0 flex-col gap-1 overflow-y-auto border-r border-slate-200 bg-white p-1.5 sm:w-20 sm:p-2">
          <button className={tool} onClick={() => addText()}>
            <Type className="h-5 w-5" /> {t("des.tool.text")}
          </button>
          <div className="group relative">
            <button className={tool}>
              <Braces className="h-5 w-5" /> {t("des.tool.field")}
            </button>
            <div className="invisible absolute left-full top-0 z-30 ml-1 max-h-[70vh] w-60 overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-xl group-hover:visible">
              {CARD_FIELDS.map((f) => (
                <button key={f.key} onClick={() => addText(`{{${f.key}}}`)} className="block w-full px-3 py-1.5 text-left text-sm hover:bg-slate-50">
                  {f[lang]} <span className="text-xs text-slate-400">{`{{${f.key}}}`}</span>
                </button>
              ))}
            </div>
          </div>
          <button className={tool} onClick={() => addElement({ type: "image", binding: "photo", fit: "cover", cornerRadius: 12, ...center(240, 300) } as CardElement)}>
            <UserSquare className="h-5 w-5" /> {t("des.tool.photo")}
          </button>
          <button className={tool} onClick={() => addElement({ type: "image", binding: "logo", fit: "contain", cornerRadius: 0, ...center(140, 140) } as CardElement)}>
            <Building2 className="h-5 w-5" /> {t("des.tool.logo")}
          </button>
          <button className={tool} onClick={() => imgInput.current?.click()}>
            <ImagePlus className="h-5 w-5" /> {t("des.tool.image")}
          </button>
          <input ref={imgInput} type="file" accept="image/*" hidden onChange={(e) => { addUploadedImage(e.target.files?.[0]); e.target.value = ""; }} />
          <button className={tool} onClick={() => addElement({ type: "qr", fill: "#111827", background: "#ffffff", ...center(260, 260) } as CardElement)}>
            <QrCode className="h-5 w-5" /> {t("des.tool.qr")}
          </button>
          <button className={tool} onClick={() => addElement({ type: "barcode", value: "{{employeeCode}}", color: "#111111", background: "#ffffff", ...center(300, 80) } as CardElement)}>
            <Barcode className="h-5 w-5" /> {t("des.tool.barcode")}
          </button>
          <button className={tool} onClick={() => addElement({ type: "image", binding: "signature", fit: "contain", cornerRadius: 0, ...center(280, 90) } as CardElement)}>
            <PenLine className="h-5 w-5" /> {t("des.tool.signature")}
          </button>
          <button className={tool} onClick={() => addElement({ type: "image", binding: "stamp", fit: "contain", cornerRadius: 0, opacity: 0.9, ...center(150, 150) } as CardElement)}>
            <Stamp className="h-5 w-5" /> {t("des.tool.stamp")}
          </button>
          <div className="my-1 h-px bg-slate-100" />
          <button className={tool} onClick={() => addElement({ type: "rect", fill: "#3b82f6", cornerRadius: 0, ...center(300, 160) } as CardElement)}>
            <Square className="h-5 w-5" /> {t("des.tool.rect")}
          </button>
          <button className={tool} onClick={() => addElement({ type: "ellipse", fill: "#f59e0b", ...center(200, 200) } as CardElement)}>
            <Circle className="h-5 w-5" /> {t("des.tool.circle")}
          </button>
          <button className={tool} onClick={() => addElement({ type: "line", stroke: "#111827", strokeWidth: 4, ...center(400, 0) } as CardElement)}>
            <Minus className="h-5 w-5" /> {t("des.tool.line")}
          </button>
          <button className={tool} onClick={() => addElement({ type: "icon", icon: "phone", color: "#1d4ed8", strokeWidth: 2, ...center(60, 60) } as CardElement)}>
            <Smile className="h-5 w-5" /> {t("des.tool.icon")}
          </button>
          <div className="group relative">
            <button className={tool}>
              <Hexagon className="h-5 w-5" /> {t("des.tool.shape")}
            </button>
            <div className="invisible absolute left-full top-0 z-30 ml-1 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-xl group-hover:visible">
              {SHAPES.map((s) => (
                <button key={s.key} onClick={() => addShape(s.key)} className="block w-full px-3 py-1.5 text-left text-sm hover:bg-slate-50">
                  {t(s.label)}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* ---------- canvas ---------- */}
        <main ref={wrapRef} className="canvas-bg relative min-w-0 flex-1 overflow-auto">
          <div className="flex min-h-full min-w-full items-center justify-center p-10" style={{ width: design.width * scale + 80, height: design.height * scale + 80 }}>
            <div className="shadow-2xl" style={{ borderRadius: side.background.borderRadius * scale }}>
              <DesignCanvas
                key={`${sideKey}-${fontsReady}`}
                side={side}
                width={design.width}
                height={design.height}
                scale={scale}
                data={data}
                rawText={rawText}
                selectedId={selectedId}
                snap={snap}
                onSelect={setSelectedId}
                onChange={(id, patch) => updateElement(id, patch)}
              />
            </div>
          </div>
          <div className="fixed bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-xs shadow-lg">
            <button className="rounded-full p-1.5 hover:bg-slate-100" onClick={() => setZoom(Math.max(0.1, scale - 0.1))}>
              <ZoomOut className="h-4 w-4" />
            </button>
            <button className="w-14 text-center tabular-nums" onClick={() => setZoom(null)} title="Fit">
              {Math.round(scale * 100)}%
            </button>
            <button className="rounded-full p-1.5 hover:bg-slate-100" onClick={() => setZoom(Math.min(3, scale + 0.1))}>
              <ZoomIn className="h-4 w-4" />
            </button>
            <div className="mx-1 h-4 w-px bg-slate-200" />
            <button
              className={cn("flex items-center gap-1 rounded-full px-2 py-1", snap ? "text-brand" : "text-slate-400")}
              onClick={() => setSnap((s) => !s)}
              title={t("des.snap")}
            >
              <Magnet className="h-4 w-4" /> Snap
            </button>
            <span className="ml-1 text-slate-400">
              {sizeMm.w}×{sizeMm.h}mm
            </span>
          </div>
        </main>

        {/* ---------- right panel (drawer on phones / tablets) ---------- */}
        {panelOpen && <div className="fixed inset-0 top-14 z-20 bg-black/30 lg:hidden" onClick={() => setPanelOpen(false)} />}
        <aside
          className={cn(
            "fixed bottom-0 right-0 top-14 z-30 flex w-80 max-w-[88vw] shrink-0 flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform duration-200 lg:static lg:z-auto lg:max-w-none lg:translate-x-0 lg:shadow-none xl:w-96",
            panelOpen ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex border-b border-slate-200">
            {(["props", "layers"] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPanel(p)}
                className={cn("flex-1 py-2.5 text-sm", panel === p ? "border-b-2 border-brand font-semibold text-brand" : "text-slate-500")}
              >
                {p === "props" ? t("des.props") : t("des.layers", { n: side.elements.length })}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {panel === "props" ? (
              selected ? (
                <ElementProperties
                  key={selected.id}
                  el={selected}
                  cardW={design.width}
                  cardH={design.height}
                  onChange={(patch, commit) => updateElement(selected.id, patch, commit)}
                  onDelete={deleteSelected}
                  onDuplicate={() => duplicate(selected)}
                />
              ) : (
                <>
                  <Section title={t("des.cardSize")}>
                    <select
                      className="h-8 w-full rounded-md border border-slate-300 px-2 text-xs"
                      value={sizeKey}
                      onChange={(e) => {
                        const c = CARD_SIZES.find((x) => x.key === e.target.value);
                        if (c) changeSize(c.widthMm, c.heightMm);
                      }}
                    >
                      {CARD_SIZES.map((c) => (
                        <option key={c.key} value={c.key}>{t(c.labelKey)}</option>
                      ))}
                      <option value="custom" disabled>{t("new.custom")}</option>
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="number" step="0.1" className="h-8 rounded-md border border-slate-300 px-2 text-xs" value={sizeMm.w} onChange={(e) => changeSize(Number(e.target.value) || 1, sizeMm.h)} />
                      <input type="number" step="0.1" className="h-8 rounded-md border border-slate-300 px-2 text-xs" value={sizeMm.h} onChange={(e) => changeSize(sizeMm.w, Number(e.target.value) || 1)} />
                    </div>
                  </Section>
                  <BackgroundPicker width={design.width} height={design.height} current={currentBg} onApply={applyBackground} />
                  <BackgroundProperties bg={side.background} onChange={updateBackground} />
                  <div className="px-4 py-3 text-xs leading-relaxed text-slate-500">
                    {t("des.tips")}
                  </div>
                </>
              )
            ) : (
              <ul className="divide-y divide-slate-100">
                {[...side.elements].reverse().map((el) => (
                  <li
                    key={el.id}
                    onClick={() => setSelectedId(el.id)}
                    className={cn("flex cursor-pointer items-center gap-2 px-3 py-2 text-sm", el.id === selectedId ? "bg-brand/10" : "hover:bg-slate-50")}
                  >
                    <LayerIcon el={el} />
                    <span className={cn("min-w-0 flex-1 truncate", el.hidden && "text-slate-400 line-through")}>
                      {el.name || (el.type === "text" ? el.text : el.type === "image" ? `image · ${el.binding}` : el.type)}
                    </span>
                    <button className="rounded p-1 hover:bg-slate-200" onClick={(e) => { e.stopPropagation(); move(el.id, 1); }} title={t("des.up")}>
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button className="rounded p-1 hover:bg-slate-200" onClick={(e) => { e.stopPropagation(); move(el.id, -1); }} title={t("des.down")}>
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button className="rounded p-1 hover:bg-slate-200" onClick={(e) => { e.stopPropagation(); updateElement(el.id, { hidden: !el.hidden }); }}>
                      {el.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                    <button className="rounded p-1 hover:bg-slate-200" onClick={(e) => { e.stopPropagation(); updateElement(el.id, { locked: !el.locked }); }}>
                      {el.locked ? <Lock className="h-3.5 w-3.5 text-amber-600" /> : <Unlock className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      className="rounded p-1 text-red-500 hover:bg-red-50"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateSide((s) => ({ ...s, elements: s.elements.filter((x) => x.id !== el.id) }));
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
                {side.elements.length === 0 && <li className="p-6 text-center text-sm text-slate-400">{t("des.noElements")}</li>}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function LayerIcon({ el }: { el: CardElement }) {
  const c = "h-4 w-4 shrink-0 text-slate-500";
  switch (el.type) {
    case "text":
      return <Type className={c} />;
    case "image":
      return el.binding === "photo" ? <UserSquare className={c} /> : <ImageIcon className={c} />;
    case "qr":
      return <QrCode className={c} />;
    case "rect":
      return <Square className={c} />;
    case "ellipse":
      return <Circle className={c} />;
    case "line":
      return <Minus className={c} />;
    case "icon":
      return <Smile className={c} />;
    case "path":
      return <Shapes className={c} />;
    case "barcode":
      return <Barcode className={c} />;
  }
}
