import { prisma } from "@/lib/db";
import { getSettings, PUBLIC_FIELD_OPTIONS, resolveAppUrl } from "@/lib/settings";
import { PageHeader } from "@/components/ui";
import { getT } from "@/lib/i18n/server";
import { SettingsForm } from "./settings-form";
import { Departments } from "./departments";

export default async function SettingsPage() {
  const { t } = await getT();
  const [settings, departments] = await Promise.all([
    getSettings(),
    prisma.department.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { employees: true } } } }),
  ]);
  const detectedUrl = await resolveAppUrl({ ...settings, appUrl: "" });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title={t("set.title")} subtitle={t("set.subtitle")} />
      <SettingsForm settings={settings} fieldOptions={PUBLIC_FIELD_OPTIONS.map((f) => f.key)} detectedUrl={detectedUrl} />
      <Departments departments={departments.map((d) => ({ id: d.id, name: d.name, nameKh: d.nameKh, count: d._count.employees }))} />
    </div>
  );
}
