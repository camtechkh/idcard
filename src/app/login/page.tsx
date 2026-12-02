"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { IdCard, Loader2 } from "lucide-react";
import { Button, Input, Label } from "@/components/ui";
import { LangSwitch } from "@/components/lang-switch";
import { useI18n } from "@/lib/i18n/client";

function LoginForm() {
  const router = useRouter();
  const { t } = useI18n();
  const next = useSearchParams().get("next") || "/";
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (res.ok) {
      router.replace(next.startsWith("/") && !next.startsWith("//") ? next : "/");
      router.refresh();
    } else {
      setError(t("login.wrong"));
    }
  }

  return (
    <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-700 text-white">
          <IdCard className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-bold">{t("app.name")}</h1>
        <p className="text-sm text-slate-500">{t("login.subtitle")}</p>
      </div>
      <Label htmlFor="pw">{t("login.password")}</Label>
      <Input id="pw" type="password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <LangSwitch className="mt-6" />
      <Button className="mt-5 w-full bg-blue-700 hover:bg-blue-800" disabled={busy || !password}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} {t("login.submit")}
      </Button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100 p-4">
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
