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
import { ICON_NAMES, iconSvg } from "@/lib/icons";
import type { CardBackground, CardElement, TextElement } from "@/lib/card/types";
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
      <span className={compact ? "w-12 shrink-0" : "w-20 shrink-0"}>{label}</span>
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
  const set = (patch: Partial<CardElement>, commit = true) => onChange(patch, commit);

  return (
    <div>
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <input
          className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none"
          value={el.name ?? ""}
          placeholder={el.type.toUpperCase()}
          onChange={(e) => set({ name: e.target.value })}
        />
        <button onClick={onDuplicate} title="ចម្លង (Ctrl+D)" className="rounded p-1.5 hover:bg-slate-100">
          <Copy className="h-4 w-4" />
        </button>
        <button onClick={onDelete} title="លុប (Delete)" className="rounded p-1.5 text-red-600 hover:bg-red-50">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <Section title="តម្រឹមលើកាត">
        <div className="flex flex-wrap gap-1">
          <IconBtn title="ឆ្វេង" onClick={() => set({ x: 0 })}><AlignStartVertical className="h-4 w-4" /></IconBtn>
          <IconBtn title="កណ្ដាលផ្ដេក" onClick={() => set({ x: Math.round((cardW - el.width) / 2) })}><AlignCenterVertical className="h-4 w-4" /></IconBtn>
          <IconBtn title="ស្ដាំ" onClick={() => set({ x: cardW - el.width })}><AlignEndVertical className="h-4 w-4" /></IconBtn>
          <IconBtn title="លើ" onClick={() => set({ y: 0 })}><AlignStartHorizontal className="h-4 w-4" /></IconBtn>
          <IconBtn title="កណ្ដាលបញ្ឈរ" onClick={() => set({ y: Math.round((cardH - el.height) / 2) })}><AlignCenterHorizontal className="h-4 w-4" /></IconBtn>
          <IconBtn title="ក្រោម" onClick={() => set({ y: cardH - el.height })}><AlignEndHorizontal className="h-4 w-4" /></IconBtn>
        </div>
      </Section>

      <Section title="ទីតាំង & ទំហំ (px @300dpi)">
        <div className="grid grid-cols-2 gap-2">
          <Row compact label="X"><Num value={el.x} onChange={(v) => set({ x: v })} /></Row>
          <Row compact label="Y"><Num value={el.y} onChange={(v) => set({ y: v })} /></Row>
          <Row compact label="ទទឹង"><Num value={el.width} onChange={(v) => set({ width: v })} min={1} /></Row>
          <Row compact label="កម្ពស់"><Num value={el.height} onChange={(v) => set({ height: v })} /></Row>
          <Row compact label="បង្វិល°"><Num value={el.rotation} onChange={(v) => set({ rotation: v })} /></Row>
          <Row compact label="ភាពថ្លា">
            <Num value={Math.round(el.opacity * 100)} min={0} max={100} onChange={(v) => set({ opacity: Math.min(1, Math.max(0, v / 100)) })} />
          </Row>
        </div>
      </Section>

      {el.type === "text" && <TextProps el={el} set={set} />}

      {el.type === "image" && (
        <Section title="រូបភាព">
          <Row label="ប្រភព">
            <select className={small} value={el.binding} onChange={(e) => set({ binding: e.target.value as "none" })}>
              <option value="photo">រូបថតបុគ្គលិក (Field)</option>
              <option value="logo">Logo ក្រុមហ៊ុន</option>
              <option value="none">រូបភាពថេរ</option>
            </select>
          </Row>
          {el.binding === "none" && <ImageUpload folder="assets" aspect="aspect-video" defaultValue={el.src} onChange={(u) => set({ src: u })} />}
          <Row label="Fit">
            <select className={small} value={el.fit} onChange={(e) => set({ fit: e.target.value as "cover" })}>
              <option value="cover">Cover (កាត់ឱ្យពេញ)</option>
              <option value="contain">Contain (បង្ហាញទាំងមូល)</option>
              <option value="fill">Fill (ពង្រីកឱ្យពេញ)</option>
            </select>
          </Row>
          <Row label="រាងរង្វង់">
            <input type="checkbox" checked={!!el.circle} onChange={(e) => set({ circle: e.target.checked })} />
          </Row>
          {!el.circle && <Row label="កាច់ជ្រុង"><Num value={el.cornerRadius} min={0} onChange={(v) => set({ cornerRadius: v })} /></Row>}
          <Row label="ពណ៌ស៊ុម"><Color value={el.stroke ?? "#ffffff"} onChange={(v, c) => set({ stroke: v }, c)} /></Row>
          <Row label="ក្រាស់ស៊ុម"><Num value={el.strokeWidth ?? 0} min={0} onChange={(v) => set({ strokeWidth: v })} /></Row>
        </Section>
      )}

      {el.type === "qr" && (
        <Section title="QR Code">
          <p className="text-xs text-slate-500">QR នីមួយៗមាន Token សម្ងាត់សម្រាប់បុគ្គលិកម្នាក់ៗ ហើយបើកទំព័រផ្ទៀងផ្ទាត់។</p>
          <Row label="ពណ៌"><Color value={el.fill} onChange={(v, c) => set({ fill: v }, c)} /></Row>
          <Row label="ផ្ទៃក្រោយ"><Color value={el.background} onChange={(v, c) => set({ background: v }, c)} /></Row>
        </Section>
      )}

      {(el.type === "rect" || el.type === "ellipse") && (
        <Section title="រូបរាង">
          <Row label="ពណ៌"><Color value={el.fill} onChange={(v, c) => set({ fill: v }, c)} /></Row>
          <Row label="ពណ៌ស៊ុម"><Color value={el.stroke ?? "#000000"} onChange={(v, c) => set({ stroke: v }, c)} /></Row>
          <Row label="ក្រាស់ស៊ុម"><Num value={el.strokeWidth ?? 0} min={0} onChange={(v) => set({ strokeWidth: v })} /></Row>
          {el.type === "rect" && <Row label="កាច់ជ្រុង"><Num value={el.cornerRadius} min={0} onChange={(v) => set({ cornerRadius: v })} /></Row>}
        </Section>
      )}

      {el.type === "line" && (
        <Section title="បន្ទាត់">
          <Row label="ពណ៌"><Color value={el.stroke} onChange={(v, c) => set({ stroke: v }, c)} /></Row>
          <Row label="ក្រាស់"><Num value={el.strokeWidth} min={1} onChange={(v) => set({ strokeWidth: v })} /></Row>
          <Row label="ដាច់ៗ"><input type="checkbox" checked={!!el.dash} onChange={(e) => set({ dash: e.target.checked })} /></Row>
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
                className={cn("rounded border p-1 text-[9px]", el.icon === n ? "border-brand bg-brand/10" : "border-slate-200")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={n} className="mx-auto h-5 w-5" src={`data:image/svg+xml;utf8,${encodeURIComponent(iconPreview(n))}`} />
              </button>
            ))}
          </div>
          <Row label="ពណ៌"><Color value={el.color} onChange={(v, c) => set({ color: v }, c)} /></Row>
          <Row label="ក្រាស់"><Num value={el.strokeWidth} step={0.25} min={0.5} onChange={(v) => set({ strokeWidth: v })} /></Row>
        </Section>
      )}
    </div>
  );
}

const iconPreview = (n: string) => iconSvg(n, "#334155", 2);

function TextProps({ el, set }: { el: TextElement; set: (p: Partial<TextElement>, commit?: boolean) => void }) {
  const bold = el.fontStyle.includes("bold");
  const italic = el.fontStyle.includes("italic");
  const style = (b: boolean, i: boolean) => ((b && i ? "bold italic" : b ? "bold" : i ? "italic" : "normal") as TextElement["fontStyle"]);
  return (
    <Section title="អក្សរ">
      <textarea
        className={cn(inputClass, "h-auto min-h-16 py-1.5 text-sm")}
        value={el.text}
        onChange={(e) => set({ text: e.target.value }, false)}
        onBlur={(e) => set({ text: e.target.value }, true)}
      />
      <select
        className={small}
        value=""
        onChange={(e) => {
          if (e.target.value) set({ text: `${el.text}{{${e.target.value}}}` });
        }}
      >
        <option value="">+ បញ្ចូល Field ទិន្នន័យ…</option>
        {CARD_FIELDS.map((f) => (
          <option key={f.key} value={f.key}>{f.label} — {`{{${f.key}}}`}</option>
        ))}
      </select>
      <Row label="ពុម្ពអក្សរ">
        <select className={small} value={el.fontFamily} onChange={(e) => set({ fontFamily: e.target.value })} style={{ fontFamily: el.fontFamily }}>
          {FONT_OPTIONS.map((f) => (
            <option key={f.family} value={f.family} style={{ fontFamily: f.family }}>{f.label}</option>
          ))}
        </select>
      </Row>
      <Row label="ទំហំ"><Num value={el.fontSize} min={4} onChange={(v) => set({ fontSize: v })} /></Row>
      <Row label="ពណ៌"><Color value={el.fill} onChange={(v, c) => set({ fill: v }, c)} /></Row>
      <div className="flex flex-wrap gap-1">
        <IconBtn title="ដិត" active={bold} onClick={() => set({ fontStyle: style(!bold, italic) })}><Bold className="h-4 w-4" /></IconBtn>
        <IconBtn title="ទ្រេត" active={italic} onClick={() => set({ fontStyle: style(bold, !italic) })}><Italic className="h-4 w-4" /></IconBtn>
        <span className="mx-1 w-px bg-slate-200" />
        <IconBtn title="ឆ្វេង" active={el.align === "left"} onClick={() => set({ align: "left" })}><AlignLeft className="h-4 w-4" /></IconBtn>
        <IconBtn title="កណ្ដាល" active={el.align === "center"} onClick={() => set({ align: "center" })}><AlignCenter className="h-4 w-4" /></IconBtn>
        <IconBtn title="ស្ដាំ" active={el.align === "right"} onClick={() => set({ align: "right" })}><AlignRight className="h-4 w-4" /></IconBtn>
      </div>
      <Row label="បញ្ឈរ">
        <select className={small} value={el.verticalAlign} onChange={(e) => set({ verticalAlign: e.target.value as "top" })}>
          <option value="top">លើ</option>
          <option value="middle">កណ្ដាល</option>
          <option value="bottom">ក្រោម</option>
        </select>
      </Row>
      <Row label="គម្លាតបន្ទាត់"><Num value={el.lineHeight} step={0.05} min={0.5} onChange={(v) => set({ lineHeight: v })} /></Row>
      <Row label="គម្លាតអក្សរ"><Num value={el.letterSpacing} step={0.5} onChange={(v) => set({ letterSpacing: v })} /></Row>
      <Row label="បង្រួមឱ្យល្មម">
        <input type="checkbox" checked={!!el.autoFit} onChange={(e) => set({ autoFit: e.target.checked })} />
        <span className="text-[11px] text-slate-400">សម្រាប់ឈ្មោះវែង</span>
      </Row>
    </Section>
  );
}

export function BackgroundProperties({
  bg,
  onChange,
}: {
  bg: CardBackground;
  onChange: (patch: Partial<CardBackground>, commit?: boolean) => void;
}) {
  return (
    <>
      <Section title="ផ្ទៃខាងក្រោយ">
        <Row label="ពណ៌"><Color value={bg.color} onChange={(v, c) => onChange({ color: v }, c)} /></Row>
        <div className="text-xs text-slate-600">រូបគំរូកាត / រូបផ្ទៃក្រោយ</div>
        <ImageUpload
          key={bg.imageUrl ?? "none"}
          folder="templates"
          aspect="aspect-[85.6/54]"
          defaultValue={bg.imageUrl}
          label="Upload រូបគំរូកាត"
          onChange={(u) => onChange({ imageUrl: u || undefined })}
        />
        {bg.imageUrl && (
          <>
            <Row label="Fit">
              <select className={small} value={bg.imageFit} onChange={(e) => onChange({ imageFit: e.target.value as "cover" })}>
                <option value="fill">Fill</option>
                <option value="cover">Cover</option>
                <option value="contain">Contain</option>
              </select>
            </Row>
            <label className="flex items-start gap-2 text-xs text-slate-600">
              <input type="checkbox" className="mt-0.5" checked={!!bg.imageAsGuide} onChange={(e) => onChange({ imageAsGuide: e.target.checked })} />
              <span>ប្រើជារូបយោងតែប៉ុណ្ណោះ (មិនបោះពុម្ព) — សម្រាប់គូរតាមគំរូ</span>
            </label>
          </>
        )}
      </Section>
      <Section title="ស៊ុម & ជ្រុង">
        <Row label="ពណ៌ស៊ុម"><Color value={bg.borderColor} onChange={(v, c) => onChange({ borderColor: v }, c)} /></Row>
        <Row label="ក្រាស់ស៊ុម"><Num value={bg.borderWidth} min={0} onChange={(v) => onChange({ borderWidth: v })} /></Row>
        <Row label="កាច់ជ្រុង"><Num value={bg.borderRadius} min={0} onChange={(v) => onChange({ borderRadius: v })} /></Row>
      </Section>
    </>
  );
}
