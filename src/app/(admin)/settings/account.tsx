"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { KeyRound, Loader2, LogOut, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { addAdmin, changePassword, removeAdmin, signOutEverywhere, updateProfile, type AccountState } from "@/app/actions/account";
import { Badge, Button, Card, Field, Input } from "@/components/ui";
import { useI18n } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/messages";
import { formatDate } from "@/lib/utils";

interface U {
  id: string;
  email: string;
  name: string | null;
  role: string;
  lastLoginAt: string | null;
}

function Msg({ state, okKey }: { state: AccountState; okKey: MessageKey }) {
  const { t } = useI18n();
  if (state?.error) return <p className="text-sm text-red-600">{t(state.error as MessageKey)}</p>;
  if (state?.ok) return <p className="text-sm text-emerald-700">{t(okKey)}</p>;
  return null;
}

export function AccountSection({ me, users }: { me: { id: string; email: string; name: string | null }; users: U[] }) {
  const { t } = useI18n();
  const [profile, profileAction, profilePending] = useActionState(updateProfile, null);
  const [pw, pwAction, pwPending] = useActionState(changePassword, null);
  const [add, addAction, addPending] = useActionState(addAdmin, null);
  const [pending, start] = useTransition();
  const [signedOut, setSignedOut] = useState(false);
  const pwForm = useRef<HTMLFormElement>(null);
  const addForm = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (pw?.ok) pwForm.current?.reset();
  }, [pw]);
  useEffect(() => {
    if (add?.ok) addForm.current?.reset();
  }, [add]);

  return (
    <Card className="p-6">
      <h2 className="mb-4 flex items-center gap-2 font-semibold">
        <ShieldCheck className="h-5 w-5 text-brand" /> {t("acc.title")}
      </h2>

      <div className="grid gap-6 lg:grid-cols-2">
        <form action={profileAction} className="space-y-3 rounded-[var(--r-card)] border border-slate-200 p-4">
          <div className="text-sm font-semibold">{t("acc.profile")}</div>
          <Field label={t("acc.name")}>
            <Input name="name" defaultValue={me.name ?? ""} />
          </Field>
          <Field label={t("acc.email")}>
            <Input name="email" type="email" required defaultValue={me.email} autoComplete="username" />
          </Field>
          <div className="flex items-center gap-3">
            <Button variant="outline" disabled={profilePending}>
              {profilePending && <Loader2 className="h-4 w-4 animate-spin" />} {t("acc.saveProfile")}
            </Button>
            <Msg state={profile} okKey="common.saved" />
          </div>
        </form>

        <form ref={pwForm} action={pwAction} className="space-y-3 rounded-[var(--r-card)] border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <KeyRound className="h-4 w-4" /> {t("acc.changePw")}
          </div>
          <Field label={t("acc.current")}>
            <Input name="current" type="password" required autoComplete="current-password" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t("acc.new")}>
              <Input name="next" type="password" required minLength={8} autoComplete="new-password" />
            </Field>
            <Field label={t("acc.confirm")}>
              <Input name="confirm" type="password" required minLength={8} autoComplete="new-password" />
            </Field>
          </div>
          <p className="text-xs text-slate-500">{t("acc.pwHint")}</p>
          <div className="flex items-center gap-3">
            <Button disabled={pwPending}>
              {pwPending && <Loader2 className="h-4 w-4 animate-spin" />} {t("acc.updatePw")}
            </Button>
            <Msg state={pw} okKey="acc.pwChanged" />
          </div>
        </form>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <div className="text-sm font-semibold">{t("acc.admins")}</div>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                await signOutEverywhere();
                setSignedOut(true);
              })
            }
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" /> {signedOut ? t("acc.signOutAllDone") : t("acc.signOutAll")}
          </button>
        </div>
        <ul className="divide-y divide-slate-100 rounded-[var(--r-card)] border border-slate-200">
          {users.map((u) => (
            <li key={u.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/10 font-semibold text-brand">
                {(u.name || u.email).slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">
                  {u.name || u.email}{" "}
                  {u.id === me.id && <Badge className="ml-1 bg-brand/10 text-brand">{t("acc.you")}</Badge>}
                  {u.role === "owner" && <Badge className="ml-1 bg-amber-100 text-amber-800">owner</Badge>}
                </div>
                <div className="truncate text-xs text-slate-500">
                  {u.email} · {t("acc.lastLogin")}: {u.lastLoginAt ? formatDate(u.lastLoginAt) : t("acc.never")}
                </div>
              </div>
              {u.id !== me.id && (
                <button
                  disabled={pending}
                  className="rounded p-1.5 text-red-500 hover:bg-red-50"
                  onClick={() => confirm(t("acc.removeConfirm", { email: u.email })) && start(() => removeAdmin(u.id))}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>

        <form ref={addForm} action={addAction} className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <Input name="name" placeholder={t("acc.name")} />
          <Input name="email" type="email" required placeholder="email@company.com" autoComplete="off" />
          <Input name="password" type="password" required minLength={8} placeholder={t("acc.tempPw")} autoComplete="new-password" />
          <Button variant="outline" disabled={addPending}>
            {addPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} {t("acc.addAdmin")}
          </Button>
        </form>
        <div className="mt-2">
          <Msg state={add} okKey="common.saved" />
        </div>
      </div>
    </Card>
  );
}
