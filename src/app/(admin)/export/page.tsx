import Link from "next/link";
import { prisma } from "@/lib/db";
import { toDTO } from "@/lib/employees";
import { getSettings, resolveAppUrl } from "@/lib/settings";
import { Button, Card, PageHeader } from "@/components/ui";
import type { CardDesign } from "@/lib/card/types";
import { ExportLoader } from "./export-loader";

export default async function ExportPage({ searchParams }: { searchParams: Promise<{ ids?: string; template?: string }> }) {
  const { ids = "", template = "" } = await searchParams;
  const [templates, employees, settings] = await Promise.all([
    prisma.cardTemplate.findMany({ orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }] }),
    prisma.employee.findMany({ include: { department: true }, orderBy: { employeeCode: "asc" } }),
    getSettings(),
  ]);
  const appUrl = await resolveAppUrl(settings);

  if (templates.length === 0) {
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader title="ទាញយក & បោះពុម្ពកាត" />
        <Card className="p-10 text-center">
          <p className="mb-4 text-slate-500">សូមបង្កើតគំរូកាតជាមុនសិន។</p>
          <Link href="/templates"><Button>ទៅកាន់ គំរូកាត</Button></Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="ទាញយក & បោះពុម្ពកាត" subtitle="ជ្រើសរើសគំរូ និងបុគ្គលិក ហើយទាញយកជា PNG, ZIP ឬ PDF សម្រាប់បោះពុម្ព" />
      <ExportLoader
        templates={templates.map((t) => ({ id: t.id, name: t.name, widthMm: t.widthMm, heightMm: t.heightMm, design: t.design as unknown as CardDesign }))}
        employees={employees.map(toDTO)}
        company={{ companyName: settings.companyName, companyNameKh: settings.companyNameKh, logoUrl: settings.logoUrl, appUrl }}
        initialIds={ids ? ids.split(",") : []}
        initialTemplate={template}
      />
    </div>
  );
}
