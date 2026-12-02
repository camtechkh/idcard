"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { IdCard, LayoutDashboard, LogOut, Menu, Printer, Settings, Shapes, Users, X } from "lucide-react";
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

function Brand({ companyName, logoUrl }: { companyName: string; logoUrl: string | null }) {
  const { t } = useI18n();
  return (
    <div className="flex min-w-0 items-center gap-3">
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt="" className="h-10 w-10 shrink-0 rounded-lg object-contain" />
      ) : (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand text-white">
          <IdCard className="h-5 w-5" />
        </div>
      )}
      <div className="min-w-0">
        <div className="truncate font-bold leading-tight">{t("app.name")}</div>
        <div className="truncate text-sm text-slate-500">{companyName}</div>
      </div>
    </div>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const { t } = useI18n();
  return (
    <nav className="flex-1 space-y-1 overflow-y-auto p-3">
      {NAV.map((n) => {
        const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-[var(--r-ui)] px-3 py-3 transition",
              active ? "bg-brand/10 font-semibold text-brand" : "text-slate-600 hover:bg-slate-100",
            )}
          >
            <n.icon className="h-5 w-5 shrink-0" />
            {t(n.key)}
          </Link>
        );
      })}
    </nav>
  );
}

function Footer() {
  const { t } = useI18n();
  return (
    <div className="space-y-2 border-t border-slate-100 p-3">
      <LangSwitch />
      <form action="/api/auth/logout" method="post">
        <button className="flex w-full items-center gap-3 rounded-[var(--r-ui)] px-3 py-3 text-slate-600 hover:bg-slate-100">
          <LogOut className="h-5 w-5" /> {t("nav.logout")}
        </button>
      </form>
    </div>
  );
}

export function Sidebar({ companyName, logoUrl }: { companyName: string; logoUrl: string | null }) {
  const [open, setOpen] = useState(false);
  // close on Escape (links close it on click), and stop the page scrolling behind it
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      {/* phone / tablet top bar */}
      <header className="no-print sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:hidden">
        <button onClick={() => setOpen(true)} className="-ml-1 rounded-lg p-2 hover:bg-slate-100" aria-label="Menu">
          <Menu className="h-6 w-6" />
        </button>
        <Brand companyName={companyName} logoUrl={logoUrl} />
      </header>

      {/* phone / tablet drawer */}
      <div className={cn("no-print fixed inset-0 z-50 md:hidden", open ? "pointer-events-auto" : "pointer-events-none")}>
        <div className={cn("absolute inset-0 bg-black/40 transition-opacity", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
        <aside
          className={cn(
            "absolute inset-y-0 left-0 flex w-[82vw] max-w-xs flex-col bg-white shadow-2xl transition-transform duration-200",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-4">
            <Brand companyName={companyName} logoUrl={logoUrl} />
            <button onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-slate-100" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>
          <NavLinks onNavigate={() => setOpen(false)} />
          <Footer />
        </aside>
      </div>

      {/* desktop sidebar */}
      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex lg:w-72">
        <div className="border-b border-slate-100 px-5 py-5">
          <Brand companyName={companyName} logoUrl={logoUrl} />
        </div>
        <NavLinks />
        <Footer />
      </aside>
    </>
  );
}
