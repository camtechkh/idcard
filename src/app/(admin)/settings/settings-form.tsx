"use client";

import { useActionState } from "react";
import { Loader2, Lock, Save } from "lucide-react";
import { updateSettings } from "@/app/actions/settings";
import { ImageUpload } from "@/components/image-upload";
import { Button, Card, Field, Input } from "@/components/ui";
import type { AppSettings } from "@/lib/settings";

const PRIVATE = new Set(["salary", "address", "dateOfBirth", "phone", "email"]);

export function SettingsForm({
  settings,
  fieldOptions,
  detectedUrl,
}: {
  settings: AppSettings;
  fieldOptions: { key: string; label: string }[];
  detectedUrl: string;
}) {
  const [state, action, pending] = useActionState(updateSettings, null);

  return (
    <form action={action} className="space-y-6">
      <Card className="p-6">
        <h2 className="mb-4 font-semibold">ព័ត៌មានក្រុមហ៊ុន</h2>
        <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
          <div>
            <ImageUpload name="logoUrl" folder="logos" defaultValue={settings.logoUrl} aspect="aspect-square" label="Logo" />
          </div>
          <div className="grid gap-4">
            <Field label="ឈ្មោះក្រុមហ៊ុន (ខ្មែរ)">
              <Input name="companyNameKh" defaultValue={settings.companyNameKh} />
            </Field>
            <Field label="ឈ្មោះក្រុមហ៊ុន (អង់គ្លេស)">
              <Input name="companyName" defaultValue={settings.companyName} />
            </Field>
            <div className="grid grid-cols-3 gap-4">
              <Field label="ពណ៌ចម្បង">
                <input type="color" name="primaryColor" defaultValue={settings.primaryColor} className="h-10 w-full cursor-pointer rounded-lg border border-slate-300 p-1" />
              </Field>
              <Field label="បុព្វបទអត្តលេខ">
                <Input name="employeeCodePrefix" defaultValue={settings.employeeCodePrefix} />
              </Field>
              <Field label="សុពលភាពកាត (ឆ្នាំ)">
                <Input type="number" min={1} max={10} name="defaultValidityYears" defaultValue={settings.defaultValidityYears} />
              </Field>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="mb-1 font-semibold">QR Verification</h2>
        <p className="mb-4 text-sm text-slate-500">
          QR នីមួយៗប្រើ Token សម្ងាត់ (មិនមែនអត្តលេខ)។ ពេលស្កេន នឹងបើកទំព័រ <code className="rounded bg-slate-100 px-1">/v/&lt;token&gt;</code>។
        </p>
        <Field label="URL មូលដ្ឋានសម្រាប់ QR" hint={`ទុកទទេ = ប្រើ ${detectedUrl}។ គួរកំណត់ Domain ពិតប្រាកដរបស់អ្នក មុនពេលបោះពុម្ពកាត។`}>
          <Input name="appUrl" defaultValue={settings.appUrl} placeholder="https://idcard.yourcompany.com" />
        </Field>

        <div className="mt-5">
          <div className="mb-2 text-sm font-medium text-slate-700">ព័ត៌មានដែលសាធារណជនឃើញពេលស្កេន QR</div>
          <p className="mb-3 text-xs text-slate-500">Admin ដែល Login រួច នឹងឃើញព័ត៌មានទាំងអស់។ ប្រាក់ខែ និងព័ត៌មានឯកជន លាក់ជាលំនាំដើម។</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {fieldOptions.map((f) => (
              <label key={f.key} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50">
                <input type="checkbox" name={`pf_${f.key}`} defaultChecked={settings.publicFields.includes(f.key)} />
                <span className="flex-1">{f.label}</span>
                {PRIVATE.has(f.key) && <Lock className="h-3.5 w-3.5 text-amber-500" />}
              </label>
            ))}
          </div>
        </div>
      </Card>

      <div className="flex items-center gap-3">
        <Button disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} រក្សាទុកការកំណត់
        </Button>
        {state?.ok && !pending && <span className="text-sm text-emerald-700">បានរក្សាទុក ✓</span>}
      </div>
    </form>
  );
}
