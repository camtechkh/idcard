import Link from "next/link";
import { CreditCard, Printer, Shapes, UserCheck, UserPlus, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { Badge, Button, Card, PageHeader } from "@/components/ui";
import { formatDate, lk, requestTime, STATUS_LABEL } from "@/lib/utils";
import { getT } from "@/lib/i18n/server";

export default async function Dashboard() {
  const { t, lang } = await getT();
  const soon = new Date(requestTime() + 30 * 86400_000);
  const [total, active, templates, issued, expiring, recent, byDept, issuedThisMonth] = await Promise.all([
    prisma.employee.count(),
    prisma.employee.count({ where: { status: "ACTIVE" } }),
    prisma.cardTemplate.count(),
    prisma.issuedCard.count(),
    prisma.employee.count({ where: { expiryDate: { lte: soon }, status: "ACTIVE" } }),
    prisma.employee.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { department: true } }),
    prisma.department.findMany({ include: { _count: { select: { employees: true } } }, orderBy: { name: "asc" } }),
    prisma.issuedCard.count({
      where: { createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) } },
    }),
  ]);
  const maxDept = Math.max(1, ...byDept.map((d) => d._count.employees));

  const stats = [
    { label: t("dash.total"), value: total, icon: Users, tone: "bg-blue-50 text-blue-700" },
    { label: t("dash.active"), value: active, icon: UserCheck, tone: "bg-emerald-50 text-emerald-700" },
    { label: t("dash.templates"), value: templates, icon: Shapes, tone: "bg-violet-50 text-violet-700" },
    { label: t("dash.issued"), value: issued, icon: CreditCard, tone: "bg-amber-50 text-amber-700", sub: t("dash.thisMonth", { n: issuedThisMonth }) },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={t("dash.title")}
        subtitle={t("dash.subtitle")}
        actions={
          <>
            <Link href="/employees/new">
              <Button variant="outline">
                <UserPlus className="h-4 w-4" /> {t("dash.addEmployee")}
              </Button>
            </Link>
            <Link href="/export">
              <Button>
                <Printer className="h-4 w-4" /> {t("dash.makeCards")}
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <div className={`mb-3 inline-flex rounded-lg p-2 ${s.tone}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div className="text-3xl font-bold tabular-nums">{s.value}</div>
            <div className="text-sm text-slate-500">{s.label}</div>
            {s.sub && <div className="mt-1 text-sm text-slate-400">{s.sub}</div>}
          </Card>
        ))}
      </div>

      {expiring > 0 && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t("dash.expiring", { n: expiring })}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">{t("dash.recent")}</h2>
            <Link href="/employees" className="text-sm text-brand hover:underline">{t("dash.viewAll")}</Link>
          </div>
          {recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">{t("dash.empty")}</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map((e) => (
                <li key={e.id}>
                  <Link href={`/employees/${e.id}`} className="flex items-center gap-3 py-2.5 hover:bg-slate-50">
                    {e.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={e.photoUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-600">
                        {e.nameEn.slice(0, 1)}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{lang === "km" ? `${e.nameKh} · ${e.nameEn}` : `${e.nameEn} · ${e.nameKh}`}</div>
                      <div className="truncate text-sm text-slate-500">
                        {e.employeeCode} · {e.position ?? "—"} · {e.department?.name ?? "—"}
                      </div>
                    </div>
                    <Badge className={STATUS_LABEL[e.status].color}>{STATUS_LABEL[e.status][lk(lang)]}</Badge>
                    <span className="hidden w-24 text-right text-sm text-slate-400 sm:block">{formatDate(e.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-4 font-semibold">{t("dash.byDept")}</h2>
          {byDept.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">{t("dash.noDept")}</p>
          ) : (
            <ul className="space-y-3">
              {byDept.map((d) => (
                <li key={d.id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{lang === "km" ? d.nameKh || d.name : d.name}</span>
                    <span className="tabular-nums text-slate-500">{d._count.employees}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-brand" style={{ width: `${(d._count.employees / maxDept) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
