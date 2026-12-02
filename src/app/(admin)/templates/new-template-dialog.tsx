"use client";

import Link from "next/link";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { FilePlus2, ImageUp, LayoutGrid, Loader2, Plus, Square, X } from "lucide-react";
import { createTemplate } from "@/app/actions/templates";
import { ImageUpload } from "@/components/image-upload";
import { Button, Field, Input, Select } from "@/components/ui";
import { CARD_SIZES } from "@/lib/card/starters";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

function Submit() {
  const { pending } = useFormStatus();
  const { t } = useI18n();
  return (
    <Button disabled={pending} className="w-full">
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <FilePlus2 className="h-4 w-4" />} {t("new.create")}
    </Button>
  );
}

export function NewTemplateDialog() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"upload" | "blank">("upload");
  const [size, setSize] = useState<string>(CARD_SIZES[0].key);
  const s = CARD_SIZES.find((c) => c.key === size) ?? CARD_SIZES[0];
  const [custom, setCustom] = useState({ w: 85.6, h: 54 });
  const isCustom = size === "custom";
  const dims = isCustom ? custom : { w: s.widthMm, h: s.heightMm };

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> {t("tpl.new")}
      </Button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-black/40 p-4" onClick={() => setOpen(false)}>
          <form action={createTemplate} className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">{t("new.title")}</h2>
              <button type="button" onClick={() => setOpen(false)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <input type="hidden" name="kind" value="blank" />
            <input type="hidden" name="widthMm" value={dims.w} />
            <input type="hidden" name="heightMm" value={dims.h} />

            <Link
              href="/templates/gallery"
              className="mb-4 flex items-center gap-3 rounded-xl border border-brand/30 bg-brand/5 p-3 hover:bg-brand/10"
            >
              <LayoutGrid className="h-6 w-6 text-brand" />
              <div>
                <div className="text-sm font-semibold">{t("tpl.gallery")}</div>
                <div className="text-sm text-slate-500">{t("new.galleryDesc")}</div>
              </div>
            </Link>

            <Field label={t("new.name")}>
              <Input name="name" placeholder={t("new.namePh")} required />
            </Field>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {(
                [
                  { key: "upload", label: t("new.upload"), desc: t("new.uploadDesc"), icon: ImageUp },
                  { key: "blank", label: t("new.blank"), desc: t("new.blankDesc"), icon: Square },
                ] as const
              ).map((k) => (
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
                    <div className="text-sm text-slate-500">{k.desc}</div>
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <Field label={t("new.size")}>
                <Select value={size} onChange={(e) => setSize(e.target.value)}>
                  {CARD_SIZES.map((c) => (
                    <option key={c.key} value={c.key}>{t(c.labelKey)}</option>
                  ))}
                  <option value="custom">{t("new.custom")}</option>
                </Select>
              </Field>
              <Field label={t("new.width")}>
                <Input type="number" step="0.1" disabled={!isCustom} value={dims.w} onChange={(e) => setCustom({ ...custom, w: Number(e.target.value) })} />
              </Field>
              <Field label={t("new.height")}>
                <Input type="number" step="0.1" disabled={!isCustom} value={dims.h} onChange={(e) => setCustom({ ...custom, h: Number(e.target.value) })} />
              </Field>
            </div>

            {kind === "upload" && (
              <div className="mt-4 grid grid-cols-2 gap-4">
                <Field label={t("new.front")}>
                  <ImageUpload name="bgFront" folder="templates" aspect="aspect-[85.6/54]" label={t("new.uploadFront")} />
                </Field>
                <Field label={t("new.back")}>
                  <ImageUpload name="bgBack" folder="templates" aspect="aspect-[85.6/54]" label={t("new.uploadBack")} />
                </Field>
                <p className="col-span-2 text-sm text-slate-500">{t("new.uploadHint")}</p>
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
