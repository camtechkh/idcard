"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Download, FileArchive, FileText, Loader2, Pencil, Printer, Search } from "lucide-react";
import { recordIssuedCards } from "@/app/actions/settings";
import { Button, Card, Field, Input, Select } from "@/components/ui";
import { employeeToCardData, type CompanyInfo, type EmployeeDTO } from "@/lib/card/fields";
import { exportA4Sheet, exportCardPdf, exportPng, safeName, type ExportJob } from "@/lib/card/export";
import { renderSide } from "@/lib/card/render";
import type { CardDesign, SideKey } from "@/lib/card/types";
import { cn, lk, STATUS_LABEL } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/client";

interface TemplateDTO {
  id: string;
  name: string;
  widthMm: number;
  heightMm: number;
  design: CardDesign;
}

export function ExportStudio({
  templates,
  employees,
  company,
  initialIds,
  initialTemplate,
}: {
  templates: TemplateDTO[];
  employees: EmployeeDTO[];
  company: CompanyInfo;
  initialIds: string[];
  initialTemplate: string;
}) {
  const { t, lang } = useI18n();
  const [templateId, setTemplateId] = useState(templates.find((t) => t.id === initialTemplate)?.id ?? templates[0].id);
  const [selected, setSelected] = useState<Set<string>>(new Set(initialIds.length ? initialIds : employees.slice(0, 1).map((e) => e.id)));
  const [sides, setSides] = useState<"both" | SideKey>("both");
  const [dpi, setDpi] = useState(300);
  const [roundCorners, setRoundCorners] = useState(true);
  const [q, setQ] = useState("");
  const [onlyActive, setOnlyActive] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [previewState, setPreview] = useState<{ key: string; front?: string; back?: string }>({ key: "" });
  const [previewIdx, setPreviewIdx] = useState(0);
  const [error, setError] = useState("");
  const [issueDate, setIssueDate] = useState("");

  const template = templates.find((t) => t.id === templateId)!;
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return employees.filter(
      (e) =>
        (!onlyActive || e.status === "ACTIVE") &&
        (!s || [e.nameEn, e.nameKh, e.employeeCode, e.department ?? "", e.position ?? ""].some((v) => v.toLowerCase().includes(s))),
    );
  }, [employees, q, onlyActive]);
  const chosen = useMemo(() => employees.filter((e) => selected.has(e.id)), [employees, selected]);
  const previewEmp = chosen[Math.min(previewIdx, chosen.length - 1)];

  // live preview of one selected employee
  useEffect(() => {
    let alive = true;
    if (!previewEmp) return;
    const key = `${template.id}:${previewEmp.id}`;
    const data = employeeToCardData(previewEmp, company, issueDate);
    Promise.all([
      renderSide(template.design, "front", data, { pixelRatio: 0.6 }),
      renderSide(template.design, "back", data, { pixelRatio: 0.6 }),
    ]).then(([front, back]) => alive && setPreview({ key, front, back }));
    return () => {
      alive = false;
    };
  }, [template, previewEmp, company, issueDate]);

  const preview = previewEmp && previewState.key === `${template.id}:${previewEmp.id}` ? previewState : { key: "" } as { key: string; front?: string; back?: string };
  const sideList: SideKey[] = sides === "both" ? ["front", "back"] : [sides];

  function job(): ExportJob {
    return {
      design: template.design,
      widthMm: template.widthMm,
      heightMm: template.heightMm,
      items: chosen.map((e) => ({ fileBase: safeName(`${e.employeeCode}_${e.nameEn}`), data: employeeToCardData(e, company, issueDate) })),
      sides: sideList,
      dpi,
      roundCorners,
      onProgress: (done, total) => setProgress({ done, total }),
    };
  }

  async function run(kind: "png" | "pdf" | "a4" | "print") {
    if (!chosen.length) return;
    setBusy(kind);
    setError("");
    setProgress({ done: 0, total: chosen.length * sideList.length });
    try {
      const stamp = new Date().toISOString().slice(0, 10);
      if (kind === "png") await exportPng(job(), `id-cards-${stamp}.zip`);
      if (kind === "pdf") await exportCardPdf(job(), `id-cards-${stamp}.pdf`);
      if (kind === "a4") await exportA4Sheet(job(), { filename: `id-cards-A4-${stamp}.pdf` });
      if (kind === "print") await exportA4Sheet(job(), { autoPrint: true });
      await recordIssuedCards(chosen.map((e) => e.id), template.id, kind.toUpperCase());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  function toggle(id: string) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  const allFilteredSelected = filtered.length > 0 && filtered.every((e) => selected.has(e.id));
  const pxW = Math.round((template.widthMm / 25.4) * dpi);
  const pxH = Math.round((template.heightMm / 25.4) * dpi);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0 space-y-6">
        {/* preview */}
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">{t("exp.preview")}</h2>
            <div className="flex items-center gap-2 text-sm">
              {chosen.length > 1 && (
                <Select className="h-8 w-56 text-sm" value={previewIdx} onChange={(e) => setPreviewIdx(Number(e.target.value))}>
                  {chosen.map((e, i) => (
                    <option key={e.id} value={i}>{e.employeeCode} · {e.nameEn}</option>
                  ))}
                </Select>
              )}
              <Link href={`/designer/${template.id}`}>
                <Button size="sm" variant="outline"><Pencil className="h-3.5 w-3.5" /> {t("exp.editTpl")}</Button>
              </Link>
            </div>
          </div>
          <div className="canvas-bg flex min-h-64 flex-wrap items-center justify-center gap-4 rounded-xl p-3 sm:gap-6 sm:p-6">
            {!previewEmp && <p className="text-sm text-slate-500">{t("exp.choose")}</p>}
            {previewEmp &&
              (["front", "back"] as const).map((s) => (
                <div key={s} className={cn("w-full text-center sm:w-auto", !sideList.includes(s) && "opacity-30")}>
                  {preview[s] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={preview[s]} alt={s} className="mx-auto max-h-72 w-full max-w-full rounded-lg object-contain shadow-xl sm:w-auto" />
                  ) : (
                    <div className="flex h-40 w-64 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
                  )}
                  <div className="mt-2 text-sm text-slate-500">{s === "front" ? t("des.front") : t("des.back")}</div>
                </div>
              ))}
          </div>
        </Card>

        {/* employee picker */}
        <Card>
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-4">
            <div className="relative min-w-52 flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("exp.searchPh")} className="pl-9" />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={onlyActive} onChange={(e) => setOnlyActive(e.target.checked)} /> {t("exp.onlyActive")}
            </label>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setSelected((s) => {
                  const n = new Set(s);
                  filtered.forEach((e) => (allFilteredSelected ? n.delete(e.id) : n.add(e.id)));
                  return n;
                })
              }
            >
              {allFilteredSelected ? t("exp.deselectAll") : t("exp.selectAll", { n: filtered.length })}
            </Button>
          </div>
          <ul className="max-h-[420px] divide-y divide-slate-100 overflow-y-auto">
            {filtered.map((e) => (
              <li key={e.id}>
                <label className="flex cursor-pointer items-center gap-3 px-4 py-2 hover:bg-slate-50">
                  <input type="checkbox" checked={selected.has(e.id)} onChange={() => toggle(e.id)} />
                  {e.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={e.photoUrl} alt="" className="h-9 w-9 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-600">{e.nameEn.slice(0, 1)}</div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{lang === "km" ? `${e.nameKh} · ${e.nameEn}` : `${e.nameEn} · ${e.nameKh}`}</div>
                    <div className="truncate text-sm text-slate-500">{e.employeeCode} · {e.position ?? "—"} · {e.department ?? "—"}</div>
                  </div>
                  {!e.photoUrl && <span className="text-xs text-amber-600">{t("exp.noPhoto")}</span>}
                  <span className={cn("rounded-full px-2 py-0.5 text-xs", STATUS_LABEL[e.status]?.color)}>{STATUS_LABEL[e.status]?.[lk(lang)]}</span>
                </label>
              </li>
            ))}
            {filtered.length === 0 && <li className="p-8 text-center text-sm text-slate-500">{t("exp.notFound")}</li>}
          </ul>
        </Card>
      </div>

      {/* options */}
      <div>
        <Card className="space-y-4 p-5 lg:sticky lg:top-6">
          <Field label={t("exp.template")}>
            <Select value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>{t.name} ({t.widthMm}×{t.heightMm}mm)</option>
              ))}
            </Select>
          </Field>
          <Field label={t("exp.sides")}>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 text-sm">
              {([["both", t("exp.both")], ["front", t("exp.front")], ["back", t("exp.back")]] as const).map(([k, l]) => (
                <button key={k} onClick={() => setSides(k)} className={cn("rounded-md py-1.5", sides === k ? "bg-white font-semibold shadow-sm" : "text-slate-500")}>
                  {l}
                </button>
              ))}
            </div>
          </Field>
          <Field label={t("exp.dpi")} hint={t("exp.imgSize", { w: pxW, h: pxH })}>
            <Select value={dpi} onChange={(e) => setDpi(Number(e.target.value))}>
              <option value={150}>{t("exp.dpi150")}</option>
              <option value={300}>{t("exp.dpi300")}</option>
              <option value={600}>{t("exp.dpi600")}</option>
            </Select>
          </Field>
          <Field label={t("exp.issueDate")} hint={t("exp.issueHint")}>
            <Input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
          </Field>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={roundCorners} onChange={(e) => setRoundCorners(e.target.checked)} /> {t("exp.round")}
          </label>

          <div className="rounded-lg bg-slate-50 px-3 py-2 text-sm">
            {t("exp.summary", { n: chosen.length, s: sideList.length, t: chosen.length * sideList.length })}
          </div>

          <div className="grid gap-2">
            <Button onClick={() => run("png")} disabled={!!busy || !chosen.length}>
              {busy === "png" ? <Loader2 className="h-4 w-4 animate-spin" /> : chosen.length * sideList.length > 1 ? <FileArchive className="h-4 w-4" /> : <Download className="h-4 w-4" />}
              {chosen.length * sideList.length > 1 ? t("exp.pngZip") : t("exp.png")}
            </Button>
            <Button variant="outline" onClick={() => run("pdf")} disabled={!!busy || !chosen.length}>
              {busy === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />} {t("exp.pdf")}
            </Button>
            <Button variant="outline" onClick={() => run("a4")} disabled={!!busy || !chosen.length}>
              {busy === "a4" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />} {t("exp.a4")}
            </Button>
            <Button variant="secondary" onClick={() => run("print")} disabled={!!busy || !chosen.length}>
              {busy === "print" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Printer className="h-4 w-4" />} {t("exp.print")}
            </Button>
          </div>

          {busy && progress.total > 0 && (
            <div>
              <div className="mb-1 flex justify-between text-sm text-slate-500">
                <span>{t("exp.generating")}</span>
                <span>{progress.done}/{progress.total}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100">
                <div className="h-2 rounded-full bg-brand transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
              </div>
            </div>
          )}
          {error && <p className="text-sm text-red-600">{error}</p>}
          <p className="text-sm leading-relaxed text-slate-500">
            {t("exp.a4Hint")}
          </p>
        </Card>
      </div>
    </div>
  );
}
