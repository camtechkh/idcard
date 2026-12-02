import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { toDTO } from "@/lib/employees";
import { getCompanyInfo, getSettings } from "@/lib/settings";
import type { CardDesign } from "@/lib/card/types";
import { DesignerLoader } from "./designer-loader";

export const dynamic = "force-dynamic";

export default async function DesignerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [t, settings, employees] = await Promise.all([
    prisma.cardTemplate.findUnique({ where: { id } }),
    getSettings(),
    prisma.employee.findMany({ include: { department: true }, orderBy: { employeeCode: "asc" }, take: 300 }),
  ]);
  if (!t) notFound();
  const company = await getCompanyInfo(settings);

  return (
    <div style={{ ["--brand" as string]: settings.primaryColor }}>
      <DesignerLoader
        template={{ id: t.id, name: t.name, widthMm: t.widthMm, heightMm: t.heightMm, design: t.design as unknown as CardDesign }}
        employees={employees.map(toDTO)}
        company={company}
      />
    </div>
  );
}
