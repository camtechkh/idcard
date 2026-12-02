"use client";

import { useState, useTransition } from "react";
import { Copy, MoreVertical, Star, Trash2 } from "lucide-react";
import { deleteTemplate, duplicateTemplate, setDefaultTemplate } from "@/app/actions/templates";
import { useI18n } from "@/lib/i18n/client";

export function TemplateActions({ id, isDefault }: { id: string; isDefault: boolean }) {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  const [pending, start] = useTransition();
  const item = "flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-50 disabled:opacity-50";
  return (
    <div className="relative">
      <button className="rounded-md p-1.5 hover:bg-slate-100" onClick={() => setOpen((o) => !o)} disabled={pending}>
        <MoreVertical className="h-4 w-4" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-1 w-48 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
            {!isDefault && (
              <button className={item} onClick={() => { setOpen(false); start(() => setDefaultTemplate(id)); }}>
                <Star className="h-4 w-4" /> {t("tpl.setDefault")}
              </button>
            )}
            <button className={item} onClick={() => { setOpen(false); start(() => duplicateTemplate(id)); }}>
              <Copy className="h-4 w-4" /> {t("tpl.duplicate")}
            </button>
            <button
              className={`${item} text-red-600`}
              onClick={() => {
                setOpen(false);
                if (confirm(t("tpl.deleteConfirm"))) start(() => deleteTemplate(id));
              }}
            >
              <Trash2 className="h-4 w-4" /> {t("common.delete")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
