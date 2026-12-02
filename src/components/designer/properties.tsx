"use client";

import {
  AlignCenter,
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignLeft,
  AlignRight,
  AlignStartHorizontal,
  AlignStartVertical,
  Bold,
  Copy,
  Italic,
  Trash2,
} from "lucide-react";
import { ImageUpload } from "@/components/image-upload";
import { inputClass } from "@/components/ui";
import { CARD_FIELDS } from "@/lib/card/fields";
import { FONT_OPTIONS } from "@/lib/card/fonts";
import { clipShapeOf } from "@/lib/card/shapes";
import { ICON_NAMES, iconSvg } from "@/lib/icons";
import { useI18n } from "@/lib/i18n/client";
import type { CardBackground, CardElement, ClipShape, TextElement } from "@/lib/card/types";
import { cn } from "@/lib/utils";

const small = cn(inputClass, "h-8 px-2 text-xs");

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-slate-100 px-4 py-3">
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{title}</div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Row({ label, children, compact }: { label: string; children: React.ReactNode; compact?: boolean }) {
  return (
    <label className="flex items-center gap-2 text-xs text-slate-600">
      <span className={compact ? "w-12 shrink-0" : "w-24 shrink-0"}>{label}</span>
      <div className="flex min-w-0 flex-1 items-center gap-1">{children}</div>
    </label>
  );
}

function Num({ value, onChange, step = 1, min, max }: { value: number; onChange: (v: number) => void; step?: number; min?: number; max?: number }) {
  return (
    <input
      type="number"
      className={small}
      value={Number.isFinite(value) ? Math.round(value * 100) / 100 : 0}
      step={step}
      min={min}
      max={max}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}

function Color({ value, onChange }: { value: string; onChange: (v: string, commit?: boolean) => void }) {
  return (
    <div className="flex flex-1 items-center gap-1">
      <input
        type="color"
        value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"}
        onChange={(e) => onChange(e.target.value, false)}
        onBlur={(e) => onChange(e.target.value, true)}
        className="h-8 w-9 shrink-0 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
      />
      <input className={small} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function IconBtn({ active, onClick, title, children }: { active?: boolean; onClick: () => void; title: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={cn("rounded-md border p-1.5", active ? "border-brand bg-brand/10 text-brand" : "border-slate-200 text-slate-600 hover:bg-slate-50")}
    >
      {children}
    </button>
  );
}

/** Fill colour + optional gradient (rect / path). */
function FillControls({ fill, gradient, angle, set }: { fill: string; gradient?: string; angle?: number; set: (p: Record<string, unknown>, commit?: boolean) => void }) {
  const { t } = useI18n();
  return (
    <>
      <Row label={t("p.fill")}><Color value={fill} onChange={(v, c) => set({ fill: v }, c)} /></Row>
      <Row label={t("p.useGradient")}>
        <input type="checkbox" checked={!!gradient} onChange={(e) => set({ gradient: e.target.checked ? "#ffffff" : undefined })} />
      </Row>
      {gradient && (
        <>
          <Row label={t("p.gradient")}><Color value={gradient} onChange={(v, c) => set({ gradient: v }, c)} /></Row>
          <Row label={t("p.angle")}><Num value={angle ?? 0} step={15} onChange={(v) => set({ gradientAngle: v })} /></Row>
        </>
      )}
    </>
  );
}

export function ElementProperties({
  el,
  cardW,
  cardH,
  onChange,
  onDelete,
  onDuplicate,
}: {
  el: CardElement;
  cardW: number;
  cardH: number;
  onChange: (patch: Partial<CardElement>, commit?: boolean) => void;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  const { t } = useI18n();
  const set = (patch: Partial<CardElement> | Record<string, unknown>, commit = true) => onChange(patch as Partial<CardElement>, commit);

  return (
    <div>
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <input
          className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none"
          value={el.name ?? ""}
          placeholder={el.type.toUpperCase()}
          onChange={(e) => set({ name: e.target.value })}
        />
        <button onClick={onDuplicate} title={t("p.duplicate")} className="rounded p-1.5 hover:bg-slate-100">
          <Copy className="h-4 w-4" />
        </button>
        <button onClick={onDelete} title={t("p.delete")} className="rounded p-1.5 text-red-600 hover:bg-red-50">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <Section title={t("p.align")}>
        <div className="flex flex-wrap gap-1">
          <IconBtn title={t("p.left")} onClick={() => set({ x: 0 })}><AlignStartVertical className="h-4 w-4" /></IconBtn>
          <IconBtn title={t("p.centerH")} onClick={() => set({ x: Math.round((cardW - el.width) / 2) })}><AlignCenterVertical className="h-4 w-4" /></IconBtn>
          <IconBtn title={t("p.right")} onClick={() => set({ x: cardW - el.width })}><AlignEndVertical className="h-4 w-4" /></IconBtn>
          <IconBtn title={t("p.top")} onClick={() => set({ y: 0 })}><AlignStartHorizontal className="h-4 w-4" /></IconBtn>
          <IconBtn title={t("p.centerV")} onClick={() => set({ y: Math.round((cardH - el.height) / 2) })}><AlignCenterHorizontal className="h-4 w-4" /></IconBtn>
          <IconBtn title={t("p.bottom")} onClick={() => set({ y: cardH - el.height })}><AlignEndHorizontal className="h-4 w-4" /></IconBtn>
        </div>
      </Section>

      <Section title={t("p.position")}>
        <div className="grid grid-cols-2 gap-2">
          <Row compact label="X"><Num value={el.x} onChange={(v) => set({ x: v })} /></Row>
          <Row compact label="Y"><Num value={el.y} onChange={(v) => set({ y: v })} /></Row>
          <Row compact label={t("p.width")}><Num value={el.width} onChange={(v) => set({ width: v })} min={1} /></Row>
          <Row compact label={t("p.height")}><Num value={el.height} onChange={(v) => set({ height: v })} /></Row>
          <Row compact label={t("p.rotation")}><Num value={el.rotation} onChange={(v) => set({ rotation: v })} /></Row>
          <Row compact label={t("p.opacity")}>
            <Num value={Math.round(el.opacity * 100)} min={0} max={100} onChange={(v) => set({ opacity: Math.min(1, Math.max(0, v / 100)) })} />
          </Row>
        </div>
      </Section>

      {el.type === "text" && <TextProps el={el} set={set} />}

      {el.type === "image" && (
        <Section title={t("p.image")}>
          <Row label={t("p.source")}>
            <select className={small} value={el.binding} onChange={(e) => set({ binding: e.target.value })}>
              <option value="photo">{t("p.src.photo")}</option>
              <option value="logo">{t("p.src.logo")}</option>
              <option value="signature">{t("p.src.signature")}</option>
              <option value="stamp">{t("p.src.stamp")}</option>
              <option value="none">{t("p.src.none")}</option>
            </select>
          </Row>
          {el.binding === "none" && <ImageUpload folder="assets" aspect="aspect-video" defaultValue={el.src} onChange={(u) => set({ src: u })} />}
          <Row label={t("p.fit")}>
            <select className={small} value={el.fit} onChange={(e) => set({ fit: e.target.value })}>
              <option value="cover">{t("p.fit.cover")}</option>
              <option value="contain">{t("p.fit.contain")}</option>
              <option value="fill">{t("p.fit.fill")}</option>
            </select>
          </Row>
          <Row label={t("p.shape")}>
            <select className={small} value={clipShapeOf(el)} onChange={(e) => set({ clipShape: e.target.value as ClipShape, circle: false })}>
              <option value="rect">{t("p.shape.rect")}</option>
              <option value="circle">{t("p.shape.circle")}</option>
              <option value="hexagon">{t("p.shape.hexagon")}</option>
            </select>
          </Row>
          {clipShapeOf(el) === "rect" && <Row label={t("p.corner")}><Num value={el.cornerRadius} min={0} onChange={(v) => set({ cornerRadius: v })} /></Row>}
          <Row label={t("p.strokeColor")}><Color value={el.stroke ?? "#ffffff"} onChange={(v, c) => set({ stroke: v }, c)} /></Row>
          <Row label={t("p.strokeWidth")}><Num value={el.strokeWidth ?? 0} min={0} onChange={(v) => set({ strokeWidth: v })} /></Row>
          {el.binding === "logo" && (
            <Row label={t("p.placeholder")}><Color value={el.placeholderColor ?? "#1d4ed8"} onChange={(v, c) => set({ placeholderColor: v }, c)} /></Row>
          )}
        </Section>
      )}

      {el.type === "qr" && (
        <Section title="QR Code">
          <p className="text-xs text-slate-500">{t("p.qrHint")}</p>
          <Row label={t("p.color")}><Color value={el.fill} onChange={(v, c) => set({ fill: v }, c)} /></Row>
          <Row label={t("p.bg")}><Color value={el.background} onChange={(v, c) => set({ background: v }, c)} /></Row>
        </Section>
      )}

      {el.type === "barcode" && (
        <Section title={t("p.barcode")}>
          <Row label={t("p.value")}>
            <select className={small} value={el.value} onChange={(e) => set({ value: e.target.value })}>
              {["employeeCode", "phone", "nameEn"].map((k) => (
                <option key={k} value={`{{${k}}}`}>{`{{${k}}}`}</option>
              ))}
            </select>
          </Row>
          <Row label={t("p.color")}><Color value={el.color} onChange={(v, c) => set({ color: v }, c)} /></Row>
          <Row label={t("p.bg")}><Color value={el.background} onChange={(v, c) => set({ background: v }, c)} /></Row>
          <Row label={t("p.showText")}><input type="checkbox" checked={!!el.showText} onChange={(e) => set({ showText: e.target.checked })} /></Row>
        </Section>
      )}

      {el.type === "rect" && (
        <Section title={t("p.shape")}>
          <FillControls fill={el.fill} gradient={el.gradient} angle={el.gradientAngle} set={set} />
          <Row label={t("p.strokeColor")}><Color value={el.stroke ?? "#000000"} onChange={(v, c) => set({ stroke: v }, c)} /></Row>
          <Row label={t("p.strokeWidth")}><Num value={el.strokeWidth ?? 0} min={0} onChange={(v) => set({ strokeWidth: v })} /></Row>
          <Row label={t("p.corner")}><Num value={el.cornerRadius} min={0} onChange={(v) => set({ cornerRadius: v })} /></Row>
        </Section>
      )}

      {el.type === "path" && (
        <Section title={t("p.shape")}>
          <FillControls fill={el.fill} gradient={el.gradient} angle={el.gradientAngle} set={set} />
          <Row label={t("p.strokeColor")}><Color value={el.stroke ?? "#000000"} onChange={(v, c) => set({ stroke: v }, c)} /></Row>
          <Row label={t("p.strokeWidth")}><Num value={el.strokeWidth ?? 0} min={0} onChange={(v) => set({ strokeWidth: v })} /></Row>
        </Section>
      )}

      {el.type === "ellipse" && (
        <Section title={t("p.shape")}>
          <Row label={t("p.fill")}><Color value={el.fill} onChange={(v, c) => set({ fill: v }, c)} /></Row>
          <Row label={t("p.strokeColor")}><Color value={el.stroke ?? "#000000"} onChange={(v, c) => set({ stroke: v }, c)} /></Row>
          <Row label={t("p.strokeWidth")}><Num value={el.strokeWidth ?? 0} min={0} onChange={(v) => set({ strokeWidth: v })} /></Row>
        </Section>
      )}

      {el.type === "line" && (
        <Section title={t("p.line")}>
          <Row label={t("p.color")}><Color value={el.stroke} onChange={(v, c) => set({ stroke: v }, c)} /></Row>
          <Row label={t("p.thickness")}><Num value={el.strokeWidth} min={1} onChange={(v) => set({ strokeWidth: v })} /></Row>
          <Row label={t("p.dash")}><input type="checkbox" checked={!!el.dash} onChange={(e) => set({ dash: e.target.checked })} /></Row>
        </Section>
      )}

      {el.type === "icon" && (
        <Section title="Icon">
          <div className="grid grid-cols-6 gap-1">
            {ICON_NAMES.map((n) => (
              <button
                key={n}
                title={n}
                onClick={() => set({ icon: n })}
                className={cn("rounded border p-1", el.icon === n ? "border-brand bg-brand/10" : "border-slate-200")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={n} className="mx-auto h-5 w-5" src={`data:image/svg+xml;utf8,${encodeURIComponent(iconSvg(n, "#334155", 2))}`} />
              </button>
            ))}
          </div>
          <Row label={t("p.color")}><Color value={el.color} onChange={(v, c) => set({ color: v }, c)} /></Row>
          <Row label={t("p.thickness")}><Num value={el.strokeWidth} step={0.25} min={0.5} onChange={(v) => set({ strokeWidth: v })} /></Row>
        </Section>
      )}
    </div>
  );
}

function TextProps({ el, set }: { el: TextElement; set: (p: Partial<TextElement>, commit?: boolean) => void }) {
  const { t, lang } = useI18n();
  const bold = el.fontStyle.includes("bold");
  const italic = el.fontStyle.includes("italic");
  const style = (b: boolean, i: boolean) => (b && i ? "bold italic" : b ? "bold" : i ? "italic" : "normal") as TextElement["fontStyle"];
  return (
    <Section title={t("p.text")}>
      <textarea
        className={cn(inputClass, "h-auto min-h-16 py-1.5 text-sm")}
        value={el.text}
        onChange={(e) => set({ text: e.target.value }, false)}
        onBlur={(e) => set({ text: e.target.value }, true)}
      />
      <select className={small} value="" onChange={(e) => e.target.value && set({ text: `${el.text}{{${e.target.value}}}` })}>
        <option value="">{t("p.insertField")}</option>
        {CARD_FIELDS.map((f) => (
          <option key={f.key} value={f.key}>{f[lang]} — {`{{${f.key}}}`}</option>
        ))}
      </select>
      <Row label={t("p.font")}>
        <select className={small} value={el.fontFamily} onChange={(e) => set({ fontFamily: e.target.value })} style={{ fontFamily: el.fontFamily }}>
          {FONT_OPTIONS.map((f) => (
            <option key={f.family} value={f.family} style={{ fontFamily: f.family }}>{f.label}</option>
          ))}
        </select>
      </Row>
      <Row label={t("p.size")}><Num value={el.fontSize} min={4} onChange={(v) => set({ fontSize: v })} /></Row>
      <Row label={t("p.color")}><Color value={el.fill} onChange={(v, c) => set({ fill: v }, c)} /></Row>
      <div className="flex flex-wrap gap-1">
        <IconBtn title={t("p.bold")} active={bold} onClick={() => set({ fontStyle: style(!bold, italic) })}><Bold className="h-4 w-4" /></IconBtn>
        <IconBtn title={t("p.italic")} active={italic} onClick={() => set({ fontStyle: style(bold, !italic) })}><Italic className="h-4 w-4" /></IconBtn>
        <span className="mx-1 w-px bg-slate-200" />
        <IconBtn title={t("p.left")} active={el.align === "left"} onClick={() => set({ align: "left" })}><AlignLeft className="h-4 w-4" /></IconBtn>
        <IconBtn title={t("p.center")} active={el.align === "center"} onClick={() => set({ align: "center" })}><AlignCenter className="h-4 w-4" /></IconBtn>
        <IconBtn title={t("p.right")} active={el.align === "right"} onClick={() => set({ align: "right" })}><AlignRight className="h-4 w-4" /></IconBtn>
      </div>
      <Row label={t("p.vertical")}>
        <select className={small} value={el.verticalAlign} onChange={(e) => set({ verticalAlign: e.target.value as "top" })}>
          <option value="top">{t("p.top")}</option>
          <option value="middle">{t("p.center")}</option>
          <option value="bottom">{t("p.bottom")}</option>
        </select>
      </Row>
      <Row label={t("p.lineHeight")}><Num value={el.lineHeight} step={0.05} min={0.5} onChange={(v) => set({ lineHeight: v })} /></Row>
      <Row label={t("p.letterSpacing")}><Num value={el.letterSpacing} step={0.5} onChange={(v) => set({ letterSpacing: v })} /></Row>
      <Row label={t("p.autoFit")}>
        <input type="checkbox" checked={!!el.autoFit} onChange={(e) => set({ autoFit: e.target.checked })} />
        <span className="text-[11px] text-slate-400">{t("p.autoFitHint")}</span>
      </Row>
    </Section>
  );
}

export function BackgroundProperties({ bg, onChange }: { bg: CardBackground; onChange: (patch: Partial<CardBackground>, commit?: boolean) => void }) {
  const { t } = useI18n();
  return (
    <>
      <Section title={t("p.background")}>
        <Row label={t("p.color")}><Color value={bg.color} onChange={(v, c) => onChange({ color: v }, c)} /></Row>
        <div className="text-xs text-slate-600">{t("p.bgImage")}</div>
        <ImageUpload
          key={bg.imageUrl ?? "none"}
          folder="templates"
          aspect="aspect-[85.6/54]"
          defaultValue={bg.imageUrl}
          label={t("p.uploadTpl")}
          onChange={(u) => onChange({ imageUrl: u || undefined })}
        />
        {bg.imageUrl && (
          <>
            <Row label={t("p.fit")}>
              <select className={small} value={bg.imageFit} onChange={(e) => onChange({ imageFit: e.target.value as "cover" })}>
                <option value="fill">{t("p.fit.fill")}</option>
                <option value="cover">{t("p.fit.cover")}</option>
                <option value="contain">{t("p.fit.contain")}</option>
              </select>
            </Row>
            <label className="flex items-start gap-2 text-xs text-slate-600">
              <input type="checkbox" className="mt-0.5" checked={!!bg.imageAsGuide} onChange={(e) => onChange({ imageAsGuide: e.target.checked })} />
              <span>{t("p.guide")}</span>
            </label>
          </>
        )}
      </Section>
      <Section title={t("p.border")}>
        <Row label={t("p.strokeColor")}><Color value={bg.borderColor} onChange={(v, c) => onChange({ borderColor: v }, c)} /></Row>
        <Row label={t("p.strokeWidth")}><Num value={bg.borderWidth} min={0} onChange={(v) => onChange({ borderWidth: v })} /></Row>
        <Row label={t("p.radius")}><Num value={bg.borderRadius} min={0} onChange={(v) => onChange({ borderRadius: v })} /></Row>
      </Section>
    </>
  );
}
