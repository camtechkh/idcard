import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const [users, s] = await Promise.all([prisma.user.count(), getSettings()]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand/10 via-slate-50 to-slate-100 p-4">
      <Suspense>
        <LoginForm firstRun={users === 0} appName={s.appName} logoUrl={s.logoUrl} />
      </Suspense>
    </div>
  );
}
