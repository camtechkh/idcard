"use client";

import { useRef, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { addDepartment, deleteDepartment } from "@/app/actions/settings";
import { Button, Card, Input } from "@/components/ui";

export function Departments({ departments }: { departments: { id: string; name: string; nameKh: string | null; count: number }[] }) {
  const form = useRef<HTMLFormElement>(null);
  const [pending, start] = useTransition();
  return (
    <Card className="p-6">
      <h2 className="mb-4 font-semibold">ផ្នែកការងារ (Departments)</h2>
      <form
        ref={form}
        action={async (fd) => {
          await addDepartment(fd);
          form.current?.reset();
        }}
        className="mb-4 flex gap-2"
      >
        <Input name="nameKh" placeholder="ឈ្មោះខ្មែរ ឧ. ហិរញ្ញវត្ថុ" />
        <Input name="name" placeholder="English name e.g. Finance" required />
        <Button variant="outline">
          <Plus className="h-4 w-4" /> បន្ថែម
        </Button>
      </form>
      <ul className="divide-y divide-slate-100">
        {departments.map((d) => (
          <li key={d.id} className="flex items-center gap-3 py-2 text-sm">
            <span className="flex-1">
              {d.nameKh && <b className="mr-2">{d.nameKh}</b>}
              <span className="text-slate-500">{d.name}</span>
            </span>
            <span className="text-xs text-slate-400">{d.count} នាក់</span>
            <button
              disabled={pending}
              className="rounded p-1.5 text-red-500 hover:bg-red-50"
              onClick={() => {
                if (confirm(`លុបផ្នែក ${d.name}? (បុគ្គលិកនៅតែមាន ប៉ុន្តែគ្មានផ្នែក)`)) start(() => deleteDepartment(d.id));
              }}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
        {departments.length === 0 && <li className="py-6 text-center text-sm text-slate-400">មិនទាន់មានផ្នែក</li>}
      </ul>
    </Card>
  );
}
