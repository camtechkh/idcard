import { Sidebar } from "@/components/sidebar";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <div className="flex min-h-screen" style={{ ["--brand" as string]: s.primaryColor }}>
      <Sidebar companyName={s.companyNameKh || s.companyName} logoUrl={s.logoUrl} />
      <main className="min-w-0 flex-1 px-8 py-8">{children}</main>
    </div>
  );
}
