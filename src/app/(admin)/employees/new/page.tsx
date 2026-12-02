import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/ui";
import { EmployeeForm } from "../employee-form";

export default async function NewEmployeePage() {
  const s = await getSettings();
  const [departments, existing] = await Promise.all([
    prisma.department.findMany({ orderBy: { name: "asc" } }),
    prisma.employee.findMany({ where: { employeeCode: { startsWith: s.employeeCodePrefix } }, select: { employeeCode: true } }),
  ]);
  const max = existing.reduce((m, e) => Math.max(m, Number(e.employeeCode.slice(s.employeeCodePrefix.length)) || 0), 0);
  const today = new Date();
  const expiry = new Date(Date.UTC(today.getFullYear() + s.defaultValidityYears, today.getMonth(), today.getDate()));

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="បន្ថែមបុគ្គលិកថ្មី" />
      <EmployeeForm
        initial={{
          employeeCode: `${s.employeeCodePrefix}${String(max + 1).padStart(4, "0")}`,
          joinDate: today.toISOString(),
          expiryDate: expiry.toISOString(),
        }}
        departments={departments.map((d) => ({ id: d.id, name: d.nameKh ? `${d.nameKh} (${d.name})` : d.name }))}
      />
    </div>
  );
}
