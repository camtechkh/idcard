import { prisma } from "@/lib/db";
import { getSettings, PUBLIC_FIELD_OPTIONS, resolveAppUrl } from "@/lib/settings";
import { PageHeader } from "@/components/ui";
import { SettingsForm } from "./settings-form";
import { Departments } from "./departments";

export default async function SettingsPage() {
  const [settings, departments] = await Promise.all([
    getSettings(),
    prisma.department.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { employees: true } } } }),
  ]);
  const detectedUrl = await resolveAppUrl({ ...settings, appUrl: "" });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="ការកំណត់ប្រព័ន្ធ" subtitle="ព័ត៌មានក្រុមហ៊ុន QR និងសិទ្ធិមើលព័ត៌មាន" />
      <SettingsForm settings={settings} fieldOptions={PUBLIC_FIELD_OPTIONS.map((f) => ({ ...f }))} detectedUrl={detectedUrl} />
      <Departments departments={departments.map((d) => ({ id: d.id, name: d.name, nameKh: d.nameKh, count: d._count.employees }))} />
    </div>
  );
}
