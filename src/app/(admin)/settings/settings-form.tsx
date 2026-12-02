"use client";

import { useActionState } from "react";
import { Loader2, Lock, Save } from "lucide-react";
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

  return (
    <form action={action} className="space-y-6">
      <Card className="flex items-center justify-between p-6">
        <h2 className="font-semibold">{t("set.language")}</h2>
        <LangSwitch className="w-48" />
      </Card>

      <Card className="p-6">
        <h2 className="font-semibold">{t("set.company")}</h2>
        <p className="mb-4 text-sm text-slate-500">{t("set.companyHint")}</p>
        <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
          <div className="space-y-4">
            <Field label={t("set.logo")}>
              <ImageUpload name="logoUrl" folder="logos" defaultValue={settings.logoUrl} aspect="aspect-square" label={t("set.logo")} />
            </Field>
            <Field label={t("set.signature")} hint={t("set.signatureHint")}>
              <ImageUpload name="signatureUrl" folder="logos" defaultValue={settings.signatureUrl} aspect="aspect-[3/1]" label={t("set.signature")} />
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
            <Field label={t("set.color")}>
              <input type="color" name="primaryColor" defaultValue={settings.primaryColor} className="h-10 w-full cursor-pointer rounded-lg border border-slate-300 p-1" />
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
        <h2 className="mb-1 font-semibold">{t("set.qr")}</h2>
        <p className="mb-4 text-sm text-slate-500">{t("set.qrDesc")}</p>
        <Field label={t("set.appUrl")} hint={t("set.appUrlHint", { url: detectedUrl })}>
          <Input name="appUrl" defaultValue={settings.appUrl} placeholder="https://idcard.yourcompany.com" />
        </Field>

        <div className="mt-5">
          <div className="mb-2 text-sm font-medium text-slate-700">{t("set.publicTitle")}</div>
          <p className="mb-3 text-xs text-slate-500">{t("set.publicDesc")}</p>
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
