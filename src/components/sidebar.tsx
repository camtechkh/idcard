"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IdCard, LayoutDashboard, LogOut, Printer, Settings, Shapes, Users } from "lucide-react";
import { LangSwitch } from "@/components/lang-switch";
import { useI18n } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/messages";
import { cn } from "@/lib/utils";

const NAV: { href: string; key: MessageKey; icon: typeof Users }[] = [
  { href: "/", key: "nav.dashboard", icon: LayoutDashboard },
  { href: "/employees", key: "nav.employees", icon: Users },
  { href: "/templates", key: "nav.templates", icon: Shapes },
  { href: "/export", key: "nav.export", icon: Printer },
  { href: "/settings", key: "nav.settings", icon: Settings },
];

export function Sidebar({ companyName, logoUrl }: { companyName: string; logoUrl: string | null }) {
  const path = usePathname();
  const { t } = useI18n();
  return (
    <aside className="no-print sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="" className="h-10 w-10 rounded-lg object-contain" />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand text-white">
            <IdCard className="h-5 w-5" />
          </div>
        )}
        <div className="min-w-0">
          <div className="truncate text-sm font-bold">{t("app.name")}</div>
          <div className="truncate text-xs text-slate-500">{companyName}</div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {NAV.map((n) => {
          const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition",
                active ? "bg-brand/10 font-semibold text-brand" : "text-slate-600 hover:bg-slate-100",
              )}
            >
              <n.icon className="h-[18px] w-[18px]" />
              {t(n.key)}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-2 border-t border-slate-100 p-3">
        <LangSwitch />
        <form action="/api/auth/logout" method="post">
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-100">
            <LogOut className="h-[18px] w-[18px]" /> {t("nav.logout")}
          </button>
        </form>
      </div>
    </aside>
  );
}
