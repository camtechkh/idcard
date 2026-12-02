import Link from "next/link";
import { notFound } from "next/navigation";
import { Printer } from "lucide-react";
import { prisma } from "@/lib/db";
import { resolveAppUrl } from "@/lib/settings";
import { getT } from "@/lib/i18n/server";
import { Button, PageHeader } from "@/components/ui";
import { EmployeeForm } from "../employee-form";

export default async function EditEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { t, lang } = await getT();
  const [e, departments, appUrl] = await Promise.all([
    prisma.employee.findUnique({ where: { id }, include: { _count: { select: { cards: true } } } }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
    resolveAppUrl(),
  ]);
  if (!e) notFound();

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title={lang === "km" ? `${e.nameKh} · ${e.nameEn}` : `${e.nameEn} · ${e.nameKh}`}
        subtitle={`${e.employeeCode} · ${t("emp.cardsIssued", { n: e._count.cards })}`}
        actions={
          <Link href={`/export?ids=${e.id}`}>
            <Button>
              <Printer className="h-4 w-4" /> {t("emp.makeCards")}
            </Button>
          </Link>
        }
      />
      <EmployeeForm
        verifyUrl={`${appUrl}/v/${e.qrToken}`}
        departments={departments.map((d) => ({ id: d.id, name: d.nameKh ? (lang === "km" ? `${d.nameKh} (${d.name})` : `${d.name} (${d.nameKh})`) : d.name }))}
        initial={{
          id: e.id,
          employeeCode: e.employeeCode,
          photoUrl: e.photoUrl,
          nameKh: e.nameKh,
          nameEn: e.nameEn,
          gender: e.gender,
          nationality: e.nationality,
          dateOfBirth: e.dateOfBirth?.toISOString() ?? null,
          position: e.position,
          positionKh: e.positionKh,
          departmentId: e.departmentId,
          salary: e.salary?.toString() ?? null,
          address: e.address,
          phone: e.phone,
          email: e.email,
          joinDate: e.joinDate?.toISOString() ?? null,
          expiryDate: e.expiryDate?.toISOString() ?? null,
          status: e.status,
          qrToken: e.qrToken,
        }}
      />
    </div>
  );
}
