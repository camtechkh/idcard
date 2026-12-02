"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { FilePlus2, ImageUp, LayoutTemplate, Loader2, Plus, Square, X } from "lucide-react";
import { createTemplate } from "@/app/actions/templates";
import { ImageUpload } from "@/components/image-upload";
import { Button, Field, Input, Select } from "@/components/ui";
import { CARD_SIZES } from "@/lib/card/starters";
import { cn } from "@/lib/utils";

const KINDS = [
  { key: "starter-landscape", label: "គំរូស្រាប់ ផ្តេក", desc: "មានប្លង់ពេញលេញ កែបានភ្លាម", icon: LayoutTemplate },
  { key: "starter-portrait", label: "គំរូស្រាប់ បញ្ឈរ", desc: "រូបថតរង្វង់ ឈ្មោះកណ្ដាល", icon: LayoutTemplate },
  { key: "upload", label: "Upload រូបគំរូកាត", desc: "ប្រើរូបកាតដែលមានជាផ្ទៃខាងក្រោយ", icon: ImageUp },
  { key: "blank", label: "កាតទទេ", desc: "រចនាពីសូន្យ", icon: Square },
];

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button disabled={pending} className="w-full">
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <FilePlus2 className="h-4 w-4" />} បង្កើត ហើយបើកកម្មវិធីរចនា
    </Button>
  );
}

export function NewTemplateDialog() {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState("starter-landscape");
  const [size, setSize] = useState(CARD_SIZES[0].key);
  const s = CARD_SIZES.find((c) => c.key === size) ?? CARD_SIZES[0];
  const [custom, setCustom] = useState({ w: s.widthMm, h: s.heightMm });
  const isCustom = size === "custom";
  const dims = isCustom ? custom : { w: s.widthMm, h: s.heightMm };

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> គំរូថ្មី
      </Button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-black/40 p-4" onClick={() => setOpen(false)}>
          <form
            action={createTemplate}
            className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">បង្កើតគំរូកាតថ្មី</h2>
              <button type="button" onClick={() => setOpen(false)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <input type="hidden" name="kind" value={kind === "upload" ? "blank" : kind} />
            <input type="hidden" name="widthMm" value={dims.w} />
            <input type="hidden" name="heightMm" value={dims.h} />

            <Field label="ឈ្មោះគំរូ">
              <Input name="name" placeholder="ឧ. កាតបុគ្គលិក 2027" required />
            </Field>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {KINDS.map((k) => (
                <button
                  type="button"
                  key={k.key}
                  onClick={() => setKind(k.key)}
                  className={cn(
                    "flex items-start gap-3 rounded-xl border p-3 text-left transition",
                    kind === k.key ? "border-brand bg-brand/5 ring-2 ring-brand/20" : "border-slate-200 hover:border-slate-300",
                  )}
                >
                  <k.icon className="mt-0.5 h-5 w-5 text-brand" />
                  <div>
                    <div className="text-sm font-semibold">{k.label}</div>
                    <div className="text-xs text-slate-500">{k.desc}</div>
                  </div>
                </button>
              ))}
            </div>

            {(kind === "blank" || kind === "upload") && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                <Field label="ទំហំកាត">
                  <Select value={size} onChange={(e) => setSize(e.target.value)}>
                    {CARD_SIZES.map((c) => (
                      <option key={c.key} value={c.key}>{c.label}</option>
                    ))}
                    <option value="custom">កំណត់ខ្លួនឯង</option>
                  </Select>
                </Field>
                <Field label="ទទឹង (mm)">
                  <Input type="number" step="0.1" disabled={!isCustom} value={dims.w} onChange={(e) => setCustom({ ...custom, w: Number(e.target.value) })} />
                </Field>
                <Field label="កម្ពស់ (mm)">
                  <Input type="number" step="0.1" disabled={!isCustom} value={dims.h} onChange={(e) => setCustom({ ...custom, h: Number(e.target.value) })} />
                </Field>
              </div>
            )}

            {kind === "upload" && (
              <div className="mt-4 grid grid-cols-2 gap-4">
                <Field label="មុខកាត (Front)">
                  <ImageUpload name="bgFront" folder="templates" aspect="aspect-[85.6/54]" label="Upload រូបមុខកាត" />
                </Field>
                <Field label="ក្រោយកាត (Back) — ជាជម្រើស">
                  <ImageUpload name="bgBack" folder="templates" aspect="aspect-[85.6/54]" label="Upload រូបក្រោយកាត" />
                </Field>
                <p className="col-span-2 text-xs text-slate-500">
                  រូបនេះនឹងក្លាយជាផ្ទៃខាងក្រោយ។ បន្ទាប់មកអ្នកអាចដាក់ Field ឈ្មោះ រូបថត QR ពីលើវា តាមទីតាំងដែលចង់បាន។
                  ល្អបំផុត សូមប្រើរូបដែលលុបអក្សរ/រូបថតគំរូចេញរួច ហើយមានសមាមាត្រដូចទំហំកាត។
                </p>
              </div>
            )}

            <div className="mt-6">
              <Submit />
            </div>
          </form>
        </div>
      )}
    </>
  );
}
