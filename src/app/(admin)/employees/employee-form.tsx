"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useTransition } from "react";
import { Loader2, RefreshCw, Save, Trash2 } from "lucide-react";
import { deleteEmployees, regenerateQrToken, saveEmployee, type ActionState } from "@/app/actions/employees";
import { ImageUpload } from "@/components/image-upload";
import { Button, Card, Field, Input, Select, Textarea } from "@/components/ui";
import { useI18n } from "@/lib/i18n/client";
import { GENDER_LABEL, lk, STATUS_LABEL, toDateInput } from "@/lib/utils";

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
  positionKh?: string | null;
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
  const { t, lang } = useI18n();
  const [state, action, saving] = useActionState<ActionState, FormData>(saveEmployee, undefined);
  const [pending, start] = useTransition();

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[260px_1fr]">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <div className="space-y-4">
        <Card className="p-4">
          <ImageUpload className="mx-auto max-w-56" name="photoUrl" folder="photos" defaultValue={initial.photoUrl} label={t("form.photo")} />
          <p className="mt-2 text-center text-sm text-slate-500">{t("common.maxSize")}</p>
        </Card>
        {initial.id && verifyUrl && (
          <Card className="space-y-2 p-4 text-sm">
            <div className="font-semibold">{t("form.qr")}</div>
            <a href={verifyUrl} target="_blank" className="block break-all text-sm text-brand hover:underline">
              {verifyUrl}
            </a>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              disabled={pending}
              onClick={() => {
                if (!confirm(t("form.regenConfirm"))) return;
                start(async () => {
                  await regenerateQrToken(initial.id!);
                  router.refresh();
                });
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" /> {t("form.regen")}
            </Button>
          </Card>
        )}
      </div>

      <Card className="p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("form.code")}>
            <Input name="employeeCode" defaultValue={initial.employeeCode} required />
          </Field>
          <Field label={t("form.status")}>
            <Select name="status" defaultValue={initial.status ?? "ACTIVE"}>
              {Object.entries(STATUS_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v[lk(lang)]}</option>
              ))}
            </Select>
          </Field>
          <Field label={t("form.nameKh")}>
            <Input name="nameKh" defaultValue={initial.nameKh} required />
          </Field>
          <Field label={t("form.nameEn")}>
            <Input name="nameEn" defaultValue={initial.nameEn} required />
          </Field>
          <Field label={t("form.gender")}>
            <Select name="gender" defaultValue={initial.gender ?? "MALE"}>
              {Object.entries(GENDER_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v[lk(lang)]}</option>
              ))}
            </Select>
          </Field>
          <Field label={t("form.nationality")}>
            <Input name="nationality" defaultValue={initial.nationality ?? "Cambodian"} />
          </Field>
          <Field label={t("form.positionKh")}>
            <Input name="positionKh" defaultValue={initial.positionKh ?? ""} placeholder="អ្នកគ្រប់គ្រង" />
          </Field>
          <Field label={t("form.position")}>
            <Input name="position" defaultValue={initial.position ?? ""} placeholder="Manager" />
          </Field>
          <Field label={t("form.department")} hint={t("form.deptHint")}>
            <Select name="departmentId" defaultValue={initial.departmentId ?? ""}>
              <option value="">{t("common.none")}</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </Select>
          </Field>
          <Field label={t("form.dob")}>
            <Input type="date" name="dateOfBirth" defaultValue={toDateInput(initial.dateOfBirth)} />
          </Field>
          <Field label={t("form.phone")}>
            <Input name="phone" defaultValue={initial.phone ?? ""} />
          </Field>
          <Field label={t("form.email")}>
            <Input type="email" name="email" defaultValue={initial.email ?? ""} />
          </Field>
          <Field label={t("form.joinDate")}>
            <Input type="date" name="joinDate" defaultValue={toDateInput(initial.joinDate)} />
          </Field>
          <Field label={t("form.expiryDate")}>
            <Input type="date" name="expiryDate" defaultValue={toDateInput(initial.expiryDate)} />
          </Field>
          <Field label={t("form.salary")} hint={t("form.salaryHint")}>
            <Input name="salary" inputMode="decimal" defaultValue={initial.salary ?? ""} />
          </Field>
          <div className="sm:col-span-2">
            <Field label={t("form.address")}>
              <Textarea name="address" defaultValue={initial.address ?? ""} rows={2} />
            </Field>
          </div>
        </div>

        {state?.error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}

        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
          <Button disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {t("common.save")}
          </Button>
          <Link href="/employees">
            <Button type="button" variant="outline">{t("common.cancel")}</Button>
          </Link>
          {initial.id && (
            <Button
              type="button"
              variant="ghost"
              className="ml-auto text-red-600 hover:bg-red-50"
              disabled={pending}
              onClick={() => {
                if (!confirm(t("form.deleteConfirm"))) return;
                start(async () => {
                  await deleteEmployees([initial.id!]);
                  router.push("/employees");
                });
              }}
            >
              <Trash2 className="h-4 w-4" /> {t("common.delete")}
            </Button>
          )}
        </div>
      </Card>
    </form>
  );
}
