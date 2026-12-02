import Link from "next/link";
import { notFound } from "next/navigation";
import { Printer } from "lucide-react";
import { prisma } from "@/lib/db";
import { resolveAppUrl } from "@/lib/settings";
import { Button, PageHeader } from "@/components/ui";
import { EmployeeForm } from "../employee-form";

export default async function EditEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [e, departments, appUrl] = await Promise.all([
    prisma.employee.findUnique({ where: { id }, include: { _count: { select: { cards: true } } } }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
    resolveAppUrl(),
  ]);
  if (!e) notFound();

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title={`${e.nameKh} · ${e.nameEn}`}
        subtitle={`${e.employeeCode} · បានបង្កើតកាត ${e._count.cards} ដង`}
        actions={
          <Link href={`/export?ids=${e.id}`}>
            <Button>
              <Printer className="h-4 w-4" /> បង្កើតកាត
            </Button>
          </Link>
        }
      />
      <EmployeeForm
        verifyUrl={`${appUrl}/v/${e.qrToken}`}
        departments={departments.map((d) => ({ id: d.id, name: d.nameKh ? `${d.nameKh} (${d.name})` : d.name }))}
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
