import Link from "next/link";
import { UserPlus } from "lucide-react";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { Button, PageHeader } from "@/components/ui";
import { EmployeeTable } from "./employee-table";
import { ImportDialog } from "./import-dialog";
import { getT } from "@/lib/i18n/server";

export default async function EmployeesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; dept?: string; status?: string }>;
}) {
  const { q = "", dept = "", status = "" } = await searchParams;
  const { t, lang } = await getT();
  const where: Prisma.EmployeeWhereInput = {
    ...(q
      ? {
          OR: [
            { nameEn: { contains: q, mode: "insensitive" } },
            { nameKh: { contains: q } },
            { employeeCode: { contains: q, mode: "insensitive" } },
            { phone: { contains: q } },
            { position: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(dept ? { departmentId: dept } : {}),
    ...(status ? { status: status as Prisma.EnumEmployeeStatusFilter["equals"] } : {}),
  };
  const [employees, departments] = await Promise.all([
    prisma.employee.findMany({ where, include: { department: true }, orderBy: { employeeCode: "asc" }, take: 500 }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title={t("emp.title")}
        subtitle={t("emp.total", { n: employees.length })}
        actions={
          <>
            <ImportDialog />
            <Link href="/employees/new">
              <Button>
                <UserPlus className="h-4 w-4" /> {t("emp.add")}
              </Button>
            </Link>
          </>
        }
      />
      <EmployeeTable
        employees={employees.map((e) => ({
          id: e.id,
          employeeCode: e.employeeCode,
          nameKh: e.nameKh,
          nameEn: e.nameEn,
          photoUrl: e.photoUrl,
          position: lang === "km" ? e.positionKh || e.position : e.position || e.positionKh,
          department: (lang === "km" ? e.department?.nameKh || e.department?.name : e.department?.name) || null,
          phone: e.phone,
          status: e.status,
          expiryDate: e.expiryDate?.toISOString() ?? null,
        }))}
        departments={departments.map((d) => ({ id: d.id, name: lang === "km" ? d.nameKh || d.name : d.name }))}
        filters={{ q, dept, status }}
      />
    </div>
  );
}
