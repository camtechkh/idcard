"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, IdCard, Info, Loader2, Lock, Mail } from "lucide-react";
import { Button, Input, Label } from "@/components/ui";
import { LangSwitch } from "@/components/lang-switch";
import { useI18n } from "@/lib/i18n/client";

export function LoginForm({ firstRun, appName, logoUrl }: { firstRun: boolean; appName: string; logoUrl: string | null }) {
  const router = useRouter();
  const params = useSearchParams();
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) {
      const next = params.get("next") || "/";
      router.replace(next.startsWith("/") && !next.startsWith("//") ? next : "/");
      router.refresh();
      return;
    }
    if (json.error === "locked") setError(t("login.locked", { m: json.minutes ?? 15 }));
    else if (typeof json.remaining === "number" && json.remaining <= 2) setError(`${t("login.wrong")} ${t("login.remaining", { n: json.remaining })}`);
    else setError(t("login.wrong"));
  }

  return (
    <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
      <div className="mb-6 flex flex-col items-center text-center">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="" className="mb-3 h-14 w-14 rounded-2xl object-contain" />
        ) : (
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-white">
            <IdCard className="h-7 w-7" />
          </div>
        )}
        <h1 className="text-xl font-bold">{appName || t("app.name")}</h1>
        <p className="text-sm text-slate-500">{t("login.subtitle")}</p>
      </div>

      {firstRun && (
        <div className="mb-4 flex gap-2 rounded-lg bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{t("login.firstRun")}</span>
        </div>
      )}

      <Label htmlFor="email">{t("login.email")}</Label>
      <div className="relative">
        <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input id="email" type="email" autoComplete="username" autoFocus required value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" placeholder="admin@company.com" />
      </div>

      <Label htmlFor="pw" className="mt-4">{t("login.password")}</Label>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input id="pw" type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="px-9" />
        <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="toggle password">
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <Button className="mt-5 w-full" disabled={busy || !email || !password}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} {t("login.submit")}
      </Button>
      <LangSwitch className="mt-6" />
    </form>
  );
}
