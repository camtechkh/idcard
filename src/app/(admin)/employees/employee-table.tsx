"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Pencil, Printer, Search, Trash2 } from "lucide-react";
import { deleteEmployees } from "@/app/actions/employees";
import { Badge, Button, Card, Input, Select } from "@/components/ui";
import { formatDate, lk, STATUS_LABEL } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/client";

interface Row {
  id: string;
  employeeCode: string;
  nameKh: string;
  nameEn: string;
  photoUrl: string | null;
  position: string | null;
  department: string | null;
  phone: string | null;
  status: string;
  expiryDate: string | null;
}

export function EmployeeTable({
  employees,
  departments,
  filters,
}: {
  employees: Row[];
  departments: { id: string; name: string }[];
  filters: { q: string; dept: string; status: string };
}) {
  const router = useRouter();
  const { t, lang } = useI18n();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, start] = useTransition();
  const [now] = useState(() => Date.now());
  const allChecked = employees.length > 0 && selected.size === employees.length;

  function toggle(id: string) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  function applyFilters(form: FormData) {
    const p = new URLSearchParams();
    for (const k of ["q", "dept", "status"]) {
      const v = form.get(k)?.toString();
      if (v) p.set(k, v);
    }
    router.push(`/employees?${p.toString()}`);
  }


  return (
    <Card>
      <form action={applyFilters} className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-4">
        <div className="relative w-full min-w-0 flex-1 sm:min-w-60">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input name="q" defaultValue={filters.q} placeholder={t("emp.searchPh")} className="pl-9" />
        </div>
        <Select name="dept" defaultValue={filters.dept} className="w-full sm:w-48">
          <option value="">{t("emp.allDepts")}</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </Select>
        <Select name="status" defaultValue={filters.status} className="w-full sm:w-48">
          <option value="">{t("emp.allStatus")}</option>
          {Object.entries(STATUS_LABEL).map(([k, v]) => (
            <option key={k} value={k}>{v[lk(lang)]}</option>
          ))}
        </Select>
        <Button variant="secondary" className="w-full sm:w-auto">{t("common.search")}</Button>
      </form>

      {selected.size > 0 && (
        <div className="flex items-center gap-3 border-b border-slate-100 bg-brand/5 px-4 py-2 text-sm">
          <span>{t("emp.selected", { n: selected.size })}</span>
          <Link href={`/export?ids=${Array.from(selected).join(",")}`}>
            <Button size="sm">
              <Printer className="h-4 w-4" /> {t("emp.makeCards")}
            </Button>
          </Link>
          <Button
            size="sm"
            variant="destructive"
            disabled={pending}
            onClick={() => {
              if (!confirm(t("emp.deleteMany", { n: selected.size }))) return;
              start(async () => {
                await deleteEmployees(Array.from(selected));
                setSelected(new Set());
              });
            }}
          >
            <Trash2 className="h-4 w-4" /> {t("common.delete")}
          </Button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-sm uppercase text-slate-500">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={allChecked}
                  onChange={() => setSelected(allChecked ? new Set() : new Set(employees.map((e) => e.id)))}
                />
              </th>
              <th className="px-2 py-3">{t("emp.col.employee")}</th>
              <th className="hidden px-2 py-3 sm:table-cell">{t("emp.col.code")}</th>
              <th className="hidden px-2 py-3 md:table-cell">{t("emp.col.position")}</th>
              <th className="hidden px-2 py-3 lg:table-cell">{t("emp.col.phone")}</th>
              <th className="hidden px-2 py-3 xl:table-cell">{t("emp.col.expiry")}</th>
              <th className="hidden px-2 py-3 sm:table-cell">{t("emp.col.status")}</th>
              <th className="w-24 px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {employees.length === 0 && (
              <tr>
                <td colSpan={8} className="py-16 text-center text-slate-500">
                  {t("emp.notFound")}
                </td>
              </tr>
            )}
            {employees.map((e) => {
              const expired = e.expiryDate && new Date(e.expiryDate).getTime() < now;
              return (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5">
                    <input type="checkbox" checked={selected.has(e.id)} onChange={() => toggle(e.id)} />
                  </td>
                  <td className="px-2 py-2.5">
                    <div className="flex items-center gap-3">
                      {e.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={e.photoUrl} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 font-semibold text-slate-600">
                          {e.nameEn.slice(0, 1)}
                        </div>
                      )}
                      <div>
                        <div className="font-medium">{lang === "km" ? e.nameKh : e.nameEn}</div>
                        <div className="text-sm text-slate-500">{lang === "km" ? e.nameEn : e.nameKh}</div>
                        <div className="text-sm text-slate-500 sm:hidden">{e.employeeCode} · {e.position ?? "—"}</div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-2 py-3 font-mono text-sm sm:table-cell">{e.employeeCode}</td>
                  <td className="hidden px-2 py-3 md:table-cell">
                    <div>{e.position ?? "—"}</div>
                    <div className="text-sm text-slate-500">{e.department ?? ""}</div>
                  </td>
                  <td className="hidden px-2 py-3 lg:table-cell">{e.phone ?? "—"}</td>
                  <td className={`hidden px-2 py-3 xl:table-cell ${expired ? "font-medium text-red-600" : ""}`}>{formatDate(e.expiryDate) || "—"}</td>
                  <td className="hidden px-2 py-3 sm:table-cell">
                    <Badge className={STATUS_LABEL[e.status]?.color}>{STATUS_LABEL[e.status]?.[lk(lang)]}</Badge>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex justify-end gap-1">
                      <Link href={`/export?ids=${e.id}`} title={t("emp.makeCards")}>
                        <Button size="icon" variant="ghost">
                          <Printer className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/employees/${e.id}`} title={t("common.edit")}>
                        <Button size="icon" variant="ghost">
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
