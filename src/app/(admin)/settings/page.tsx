import { prisma } from "@/lib/db";
import { getSettings, PUBLIC_FIELD_OPTIONS, resolveAppUrl } from "@/lib/settings";
import { PageHeader } from "@/components/ui";
import { getT } from "@/lib/i18n/server";
import { SettingsForm } from "./settings-form";
import { Departments } from "./departments";
import { AccountSection } from "./account";
import { requireAdmin } from "@/lib/session";

export default async function SettingsPage() {
  const { t } = await getT();
  const me = await requireAdmin();
  const [settings, departments, users] = await Promise.all([
    getSettings(),
    prisma.department.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { employees: true } } } }),
    prisma.user.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, email: true, name: true, role: true, lastLoginAt: true } }),
  ]);
  const detectedUrl = await resolveAppUrl({ ...settings, appUrl: "" });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title={t("set.title")} subtitle={t("set.subtitle")} />
      {process.env.RESET_ADMIN_EMAIL && (
        <div className="rounded-[var(--r-card)] border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <div className="font-semibold">⚠️ {t("acc.resetActive")}</div>
          <p className="mt-1 text-sm">{t("acc.resetActiveHint")}</p>
        </div>
      )}
      <SettingsForm settings={settings} fieldOptions={PUBLIC_FIELD_OPTIONS.map((f) => f.key)} detectedUrl={detectedUrl} />
      <AccountSection
        me={{ id: me.id, email: me.email, name: me.name }}
        users={users.map((u) => ({ ...u, lastLoginAt: u.lastLoginAt?.toISOString() ?? null }))}
      />
      <Departments departments={departments.map((d) => ({ id: d.id, name: d.name, nameKh: d.nameKh, count: d._count.employees }))} />
    </div>
  );
}
