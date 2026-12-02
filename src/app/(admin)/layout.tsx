import { Sidebar } from "@/components/sidebar";
import { getSettings } from "@/lib/settings";
import { getLang } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [s, lang] = await Promise.all([getSettings(), getLang()]);
  return (
    <div className="flex min-h-screen" style={{ ["--brand" as string]: s.primaryColor }}>
      <Sidebar companyName={lang === "km" ? s.companyNameKh || s.companyName : s.companyName || s.companyNameKh} logoUrl={s.logoUrl} />
      <main className="min-w-0 flex-1 px-8 py-8">{children}</main>
    </div>
  );
}
