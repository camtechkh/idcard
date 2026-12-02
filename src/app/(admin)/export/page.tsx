import Link from "next/link";
import { prisma } from "@/lib/db";
import { toDTO } from "@/lib/employees";
import { getCompanyInfo } from "@/lib/settings";
import { getT } from "@/lib/i18n/server";
import { Button, Card, PageHeader } from "@/components/ui";
import type { CardDesign } from "@/lib/card/types";
import { ExportLoader } from "./export-loader";

export default async function ExportPage({ searchParams }: { searchParams: Promise<{ ids?: string; template?: string }> }) {
  const { ids = "", template = "" } = await searchParams;
  const { t } = await getT();
  const [templates, employees, company] = await Promise.all([
    prisma.cardTemplate.findMany({ orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }] }),
    prisma.employee.findMany({ include: { department: true }, orderBy: { employeeCode: "asc" } }),
    getCompanyInfo(),
  ]);

  if (templates.length === 0) {
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader title={t("exp.title")} />
        <Card className="p-10 text-center">
          <p className="mb-4 text-slate-500">{t("exp.needTemplate")}</p>
          <Link href="/templates"><Button>{t("exp.goTemplates")}</Button></Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title={t("exp.title")} subtitle={t("exp.subtitle")} />
      <ExportLoader
        templates={templates.map((t) => ({ id: t.id, name: t.name, widthMm: t.widthMm, heightMm: t.heightMm, design: t.design as unknown as CardDesign }))}
        employees={employees.map(toDTO)}
        company={company}
        initialIds={ids ? ids.split(",") : []}
        initialTemplate={template}
      />
    </div>
  );
}
