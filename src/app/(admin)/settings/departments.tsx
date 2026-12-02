"use client";

import { useRef, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { addDepartment, deleteDepartment } from "@/app/actions/settings";
import { Button, Card, Input } from "@/components/ui";
import { useI18n } from "@/lib/i18n/client";

export function Departments({ departments }: { departments: { id: string; name: string; nameKh: string | null; count: number }[] }) {
  const form = useRef<HTMLFormElement>(null);
  const { t, lang } = useI18n();
  const [pending, start] = useTransition();
  return (
    <Card className="p-6">
      <h2 className="mb-4 font-semibold">{t("set.departments")}</h2>
      <form
        ref={form}
        action={async (fd) => {
          await addDepartment(fd);
          form.current?.reset();
        }}
        className="mb-4 flex gap-2"
      >
        <Input name="nameKh" placeholder={t("set.deptKhPh")} />
        <Input name="name" placeholder={t("set.deptEnPh")} required />
        <Button variant="outline">
          <Plus className="h-4 w-4" /> {t("common.add")}
        </Button>
      </form>
      <ul className="divide-y divide-slate-100">
        {departments.map((d) => (
          <li key={d.id} className="flex items-center gap-3 py-2 text-sm">
            <span className="flex-1">
              {d.nameKh && <b className="mr-2">{d.nameKh}</b>}
              <span className="text-slate-500">{d.name}</span>
            </span>
            <span className="text-xs text-slate-400">{t("common.persons", { n: d.count })}</span>
            <button
              disabled={pending}
              className="rounded p-1.5 text-red-500 hover:bg-red-50"
              onClick={() => {
                if (confirm(t("set.deptDelete", { name: lang === "km" ? d.nameKh || d.name : d.name }))) start(() => deleteDepartment(d.id));
              }}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
        {departments.length === 0 && <li className="py-6 text-center text-sm text-slate-400">{t("dash.noDept")}</li>}
      </ul>
    </Card>
  );
}
