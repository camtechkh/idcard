"use client";

import { useActionState, useState } from "react";
import { Loader2, Lock, Monitor, Moon, Save, Sun } from "lucide-react";
import { updateSettings } from "@/app/actions/settings";
import { ImageUpload } from "@/components/image-upload";
import { LangSwitch } from "@/components/lang-switch";
import { Button, Card, Field, Input } from "@/components/ui";
import { useI18n } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/messages";
import type { AppSettings } from "@/lib/settings";

const PRIVATE = new Set(["salary", "address", "dateOfBirth", "phone", "email"]);

export function SettingsForm({ settings, fieldOptions, detectedUrl }: { settings: AppSettings; fieldOptions: string[]; detectedUrl: string }) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(updateSettings, null);
  const [color, setColor] = useState(settings.primaryColor);
  const [theme, setTheme] = useState<string>(settings.theme);
  const [btn, setBtn] = useState<string>(settings.buttonStyle);

  return (
    <form action={action} className="space-y-6">
      <Card className="p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold">{t("set.appearance")}</h2>
            <p className="text-sm text-slate-500">{t("set.appearanceHint")}</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            {t("set.language")} <LangSwitch className="w-40" />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
          <Field label={t("set.favicon")} hint={t("set.faviconHint")}>
            <ImageUpload className="max-w-40" name="faviconUrl" folder="logos" defaultValue={settings.faviconUrl} aspect="aspect-square" label={t("set.favicon")} />
          </Field>
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label={t("set.appName")}>
                <Input name="appName" defaultValue={settings.appName} maxLength={80} />
              </Field>
            </div>
            <Field label={t("set.color")}>
              <div className="flex items-center gap-2">
                <input type="color" name="primaryColor" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-14 cursor-pointer rounded-[var(--r-ui)] border border-slate-300 p-1" />
                <div className="flex flex-wrap gap-1.5">
                  {SWATCHES.map((c) => (
                    <button key={c} type="button" onClick={() => setColor(c)} title={c} className="h-6 w-6 rounded-full ring-2 ring-offset-1" style={{ background: c, ["--tw-ring-color" as string]: color === c ? c : "transparent" }} />
                  ))}
                </div>
              </div>
            </Field>
            <Field label={t("set.theme")}>
              <Segmented name="theme" value={theme} onChange={setTheme} options={[["light", t("set.theme.light"), Sun], ["dark", t("set.theme.dark"), Moon], ["system", t("set.theme.system"), Monitor]]} />
            </Field>
            <Field label={t("set.buttonStyle")}>
              <Segmented name="buttonStyle" value={btn} onChange={setBtn} options={[["rounded", t("set.btn.rounded")], ["sharp", t("set.btn.sharp")], ["pill", t("set.btn.pill")]]} />
            </Field>
            <Field label={t("set.sample")}>
              <span
                className="inline-flex h-10 items-center px-5 text-sm font-medium text-white shadow-sm"
                style={{ background: color, borderRadius: btn === "pill" ? 9999 : btn === "sharp" ? 4 : 10 }}
              >
                {t("common.save")}
              </span>
            </Field>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold">{t("set.company")}</h2>
        <p className="mb-4 text-sm text-slate-500">{t("set.companyHint")}</p>
        <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
          <div className="space-y-4">
            <Field label={t("set.logo")}>
              <ImageUpload className="max-w-40" name="logoUrl" folder="logos" defaultValue={settings.logoUrl} aspect="aspect-square" label={t("set.logo")} />
            </Field>
            <Field label={t("set.signature")} hint={t("set.signatureHint")}>
              <ImageUpload className="max-w-56" name="signatureUrl" folder="logos" defaultValue={settings.signatureUrl} aspect="aspect-[3/1]" label={t("set.signature")} />
            </Field>
          </div>
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <Field label={t("set.nameKh")}>
              <Input name="companyNameKh" defaultValue={settings.companyNameKh} />
            </Field>
            <Field label={t("set.nameEn")}>
              <Input name="companyName" defaultValue={settings.companyName} />
            </Field>
            <Field label={t("set.taglineKh")}>
              <Input name="companyTaglineKh" defaultValue={settings.companyTaglineKh} />
            </Field>
            <Field label={t("set.taglineEn")}>
              <Input name="companyTagline" defaultValue={settings.companyTagline} />
            </Field>
            <Field label={t("set.addressKh")}>
              <Input name="companyAddressKh" defaultValue={settings.companyAddressKh} />
            </Field>
            <Field label={t("set.addressEn")}>
              <Input name="companyAddress" defaultValue={settings.companyAddress} />
            </Field>
            <Field label={t("set.phone")}>
              <Input name="companyPhone" defaultValue={settings.companyPhone} />
            </Field>
            <Field label={t("set.email")}>
              <Input name="companyEmail" defaultValue={settings.companyEmail} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label={t("set.prefix")}>
                <Input name="employeeCodePrefix" defaultValue={settings.employeeCodePrefix} />
              </Field>
              <Field label={t("set.validity")}>
                <Input type="number" min={1} max={10} name="defaultValidityYears" defaultValue={settings.defaultValidityYears} />
              </Field>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold">{t("set.issue")}</h2>
        <p className="mb-4 text-sm text-slate-500">{t("set.issueHint")}</p>
        <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
          <Field label={t("set.stamp")} hint={t("set.stampHint")}>
            <ImageUpload className="max-w-40" name="stampUrl" folder="logos" defaultValue={settings.stampUrl} aspect="aspect-square" label={t("set.stamp")} />
          </Field>
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <Field label={t("set.issuePlaceKh")}>
              <Input name="issuePlaceKh" defaultValue={settings.issuePlaceKh} />
            </Field>
            <Field label={t("set.issuePlace")}>
              <Input name="issuePlace" defaultValue={settings.issuePlace} />
            </Field>
            <div className="sm:col-span-2">
              <Field label={t("set.signerName")}>
                <Input name="signerName" defaultValue={settings.signerName} />
              </Field>
            </div>
            <Field label={t("set.signerTitleKh")}>
              <Input name="signerTitleKh" defaultValue={settings.signerTitleKh} />
            </Field>
            <Field label={t("set.signerTitle")}>
              <Input name="signerTitle" defaultValue={settings.signerTitle} />
            </Field>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="mb-1 font-semibold">{t("set.qr")}</h2>
        <p className="mb-4 text-sm text-slate-500">{t("set.qrDesc")}</p>
        <Field label={t("set.appUrl")} hint={t("set.appUrlHint", { url: detectedUrl })}>
          <Input name="appUrl" defaultValue={settings.appUrl} placeholder="https://idcard.yourcompany.com" />
        </Field>

        <div className="mt-5">
          <div className="mb-2 text-sm font-medium text-slate-700">{t("set.publicTitle")}</div>
          <p className="mb-3 text-sm text-slate-500">{t("set.publicDesc")}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {fieldOptions.map((k) => (
              <label key={k} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50">
                <input type="checkbox" name={`pf_${k}`} defaultChecked={settings.publicFields.includes(k)} />
                <span className="flex-1">{t(`pf.${k}` as MessageKey)}</span>
                {PRIVATE.has(k) && <Lock className="h-3.5 w-3.5 text-amber-500" />}
              </label>
            ))}
          </div>
        </div>
      </Card>

      <div className="flex items-center gap-3">
        <Button disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {t("set.save")}
        </Button>
        {state?.ok && !pending && <span className="text-sm text-emerald-700">{t("common.saved")}</span>}
      </div>
    </form>
  );
}

const SWATCHES = ["#1d4ed8", "#0f766e", "#16a34a", "#e11d48", "#ea580c", "#7c3aed", "#0891b2", "#18284f", "#111827"];

function Segmented({
  name,
  value,
  onChange,
  options,
}: {
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string, React.ComponentType<{ className?: string }>?][];
}) {
  return (
    <div className="flex gap-1 rounded-[var(--r-ui)] bg-slate-100 p-1 text-sm">
      <input type="hidden" name={name} value={value} />
      {options.map(([v, label, Icon]) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-[calc(var(--r-ui)-2px)] px-2 py-1.5 ${value === v ? "bg-white font-semibold shadow-sm" : "text-slate-500"}`}
        >
          {Icon && <Icon className="h-3.5 w-3.5" />} {label}
        </button>
      ))}
    </div>
  );
}
