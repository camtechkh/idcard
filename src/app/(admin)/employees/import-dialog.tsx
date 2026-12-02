"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, FileSpreadsheet, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui";

export function ImportDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ created: number; updated: number; errors: string[] } | null>(null);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function upload(file?: File) {
    if (!file) return;
    setBusy(true);
    setError("");
    setResult(null);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/employees/import", { method: "POST", body: fd });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) setError(json.error ?? "Import failed");
    else {
      setResult(json);
      router.refresh();
    }
    if (input.current) input.current.value = "";
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <FileSpreadsheet className="h-4 w-4" /> Import Excel
      </Button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setOpen(false)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Import បុគ្គលិកពី Excel</h2>
              <button onClick={() => setOpen(false)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <ol className="mb-4 list-decimal space-y-1 pl-5 text-sm text-slate-600">
              <li>ទាញយកឯកសារគំរូ ហើយបំពេញទិន្នន័យ (ជួរទី ១ ជាក្បាលតារាង)។</li>
              <li>ជួរឈរ <b>អត្តលេខ</b>, <b>ឈ្មោះខ្មែរ</b>, <b>ឈ្មោះអង់គ្លេស</b> ត្រូវតែមាន។</li>
              <li>បើអត្តលេខមានរួចហើយ ទិន្នន័យនឹងត្រូវបានធ្វើបច្ចុប្បន្នភាព។</li>
            </ol>
            <a href="/api/employees/sample">
              <Button variant="secondary" className="mb-4 w-full">
                <Download className="h-4 w-4" /> ទាញយកឯកសារគំរូ (.xlsx)
              </Button>
            </a>
            <div
              className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-8 text-center hover:border-brand"
              onClick={() => input.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                upload(e.dataTransfer.files?.[0]);
              }}
            >
              {busy ? <Loader2 className="h-8 w-8 animate-spin text-brand" /> : <FileSpreadsheet className="h-8 w-8 text-emerald-600" />}
              <span className="text-sm text-slate-600">{busy ? "កំពុង Import..." : "ចុច ឬ ទម្លាក់ឯកសារ .xlsx នៅទីនេះ"}</span>
            </div>
            <input ref={input} type="file" accept=".xlsx" hidden onChange={(e) => upload(e.target.files?.[0])} />
            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
            {result && (
              <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm">
                <p>
                  ✅ បង្កើតថ្មី <b>{result.created}</b> · ធ្វើបច្ចុប្បន្នភាព <b>{result.updated}</b>
                </p>
                {result.errors.length > 0 && (
                  <ul className="mt-2 max-h-40 list-disc overflow-auto pl-5 text-red-600">
                    {result.errors.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
