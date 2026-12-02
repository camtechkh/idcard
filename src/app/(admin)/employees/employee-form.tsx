"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { Loader2, RefreshCw, Save, Trash2 } from "lucide-react";
import { deleteEmployees, regenerateQrToken, saveEmployee, type ActionState } from "@/app/actions/employees";
import { ImageUpload } from "@/components/image-upload";
import { Button, Card, Field, Input, Select, Textarea } from "@/components/ui";
import { STATUS_LABEL, toDateInput } from "@/lib/utils";
import { useRouter } from "next/navigation";

export interface EmployeeFormValues {
  id?: string;
  employeeCode: string;
  photoUrl?: string | null;
  nameKh?: string;
  nameEn?: string;
  gender?: string;
  nationality?: string | null;
  dateOfBirth?: string | null;
  position?: string | null;
  departmentId?: string | null;
  salary?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  joinDate?: string | null;
  expiryDate?: string | null;
  status?: string;
  qrToken?: string;
}

export function EmployeeForm({
  initial,
  departments,
  verifyUrl,
}: {
  initial: EmployeeFormValues;
  departments: { id: string; name: string }[];
  verifyUrl?: string;
}) {
  const router = useRouter();
  const [state, action, saving] = useActionState<ActionState, FormData>(saveEmployee, undefined);
  const [pending, start] = useTransition();
  const [token, setToken] = useState(initial.qrToken);

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[260px_1fr]">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <div className="space-y-4">
        <Card className="p-4">
          <ImageUpload name="photoUrl" folder="photos" defaultValue={initial.photoUrl} label="រូបថតបុគ្គលិក (3×4)" />
          <p className="mt-2 text-center text-xs text-slate-500">PNG / JPG អតិបរមា 4MB</p>
        </Card>
        {initial.id && verifyUrl && (
          <Card className="space-y-2 p-4 text-sm">
            <div className="font-semibold">QR Verification</div>
            <a href={verifyUrl} target="_blank" className="block break-all text-xs text-brand hover:underline">
              {verifyUrl.replace(initial.qrToken ?? "", token ?? "")}
            </a>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              disabled={pending}
              onClick={() => {
                if (!confirm("បង្កើត QR ថ្មី? កាតចាស់នឹងលែងស្កេនបាន។")) return;
                start(async () => {
                  await regenerateQrToken(initial.id!);
                  setToken("(ថ្មី)");
                  router.refresh();
                });
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" /> ដកហូត QR ចាស់ / បង្កើតថ្មី
            </Button>
          </Card>
        )}
      </div>

      <Card className="p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="អត្តលេខបុគ្គលិក *">
            <Input name="employeeCode" defaultValue={initial.employeeCode} required />
          </Field>
          <Field label="ស្ថានភាព">
            <Select name="status" defaultValue={initial.status ?? "ACTIVE"}>
              {Object.entries(STATUS_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v.kh} ({v.en})</option>
              ))}
            </Select>
          </Field>
          <Field label="ឈ្មោះខ្មែរ *">
            <Input name="nameKh" defaultValue={initial.nameKh} required />
          </Field>
          <Field label="ឈ្មោះអង់គ្លេស *">
            <Input name="nameEn" defaultValue={initial.nameEn} required className="uppercase" />
          </Field>
          <Field label="ភេទ">
            <Select name="gender" defaultValue={initial.gender ?? "MALE"}>
              <option value="MALE">ប្រុស (Male)</option>
              <option value="FEMALE">ស្រី (Female)</option>
              <option value="OTHER">ផ្សេងៗ (Other)</option>
            </Select>
          </Field>
          <Field label="សញ្ជាតិ">
            <Input name="nationality" defaultValue={initial.nationality ?? "Cambodian"} />
          </Field>
          <Field label="ថ្ងៃខែឆ្នាំកំណើត (ជាជម្រើស)">
            <Input type="date" name="dateOfBirth" defaultValue={toDateInput(initial.dateOfBirth)} />
          </Field>
          <Field label="មុខតំណែង">
            <Input name="position" defaultValue={initial.position ?? ""} />
          </Field>
          <Field label="ផ្នែកការងារ" hint="បន្ថែមផ្នែកនៅក្នុង ការកំណត់">
            <Select name="departmentId" defaultValue={initial.departmentId ?? ""}>
              <option value="">— មិនជ្រើស —</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="ប្រាក់ខែ (USD)" hint="ឯកជន — មិនបង្ហាញលើ QR ជាលំនាំដើម">
            <Input name="salary" inputMode="decimal" defaultValue={initial.salary ?? ""} />
          </Field>
          <Field label="លេខទូរស័ព្ទ">
            <Input name="phone" defaultValue={initial.phone ?? ""} />
          </Field>
          <Field label="អ៊ីមែល">
            <Input type="email" name="email" defaultValue={initial.email ?? ""} />
          </Field>
          <Field label="ថ្ងៃចូលបម្រើការងារ">
            <Input type="date" name="joinDate" defaultValue={toDateInput(initial.joinDate)} />
          </Field>
          <Field label="ថ្ងៃផុតកំណត់កាត">
            <Input type="date" name="expiryDate" defaultValue={toDateInput(initial.expiryDate)} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="អាសយដ្ឋាន">
              <Textarea name="address" defaultValue={initial.address ?? ""} rows={2} />
            </Field>
          </div>
        </div>

        {state?.error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}

        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
          <Button disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} រក្សាទុក
          </Button>
          <Link href="/employees">
            <Button type="button" variant="outline">បោះបង់</Button>
          </Link>
          {initial.id && (
            <Button
              type="button"
              variant="ghost"
              className="ml-auto text-red-600 hover:bg-red-50"
              disabled={pending}
              onClick={() => {
                if (!confirm("លុបបុគ្គលិកនេះ?")) return;
                start(async () => {
                  await deleteEmployees([initial.id!]);
                  router.push("/employees");
                });
              }}
            >
              <Trash2 className="h-4 w-4" /> លុប
            </Button>
          )}
        </div>
      </Card>
    </form>
  );
}
