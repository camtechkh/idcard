"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { newQrToken } from "@/lib/employees";
import { requireAdmin } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/messages";

const optDate = z
  .string()
  .optional()
  .transform((v) => (v ? new Date(`${v}T00:00:00.000Z`) : null));
const optStr = z
  .string()
  .optional()
  .transform((v) => (v && v.trim() ? v.trim() : null));

const EmployeeSchema = z.object({
  employeeCode: z.string().trim().min(1, "form.err.code"),
  nameKh: z.string().trim().min(1, "form.err.nameKh"),
  nameEn: z.string().trim().min(1, "form.err.nameEn"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  nationality: optStr,
  dateOfBirth: optDate,
  position: optStr,
  positionKh: optStr,
  departmentId: optStr,
  salary: z
    .string()
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null))
    .refine((v) => v === null || /^\d+(\.\d{1,2})?$/.test(v), "form.err.salary"),
  address: optStr,
  phone: optStr,
  email: optStr,
  joinDate: optDate,
  expiryDate: optDate,
  status: z.enum(["ACTIVE", "ON_LEAVE", "SUSPENDED", "RESIGNED"]),
  photoUrl: optStr,
});

export type ActionState = { error?: string; ok?: boolean } | undefined;

function parse(form: FormData) {
  return EmployeeSchema.safeParse(Object.fromEntries(form.entries()));
}

export async function saveEmployee(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = form.get("id")?.toString() || null;
  const { t } = await getT();
  const parsed = parse(form);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message;
    return { error: msg?.startsWith("form.err.") ? t(msg as MessageKey) : t("form.err.invalid") };
  }
  const data = parsed.data;

  const clash = await prisma.employee.findUnique({ where: { employeeCode: data.employeeCode }, select: { id: true } });
  if (clash && clash.id !== id) return { error: t("form.err.duplicate", { code: data.employeeCode }) };

  if (id) {
    await prisma.employee.update({ where: { id }, data });
  } else {
    await prisma.employee.create({ data: { ...data, qrToken: newQrToken() } });
  }
  revalidatePath("/employees");
  revalidatePath("/");
  redirect("/employees");
}

export async function deleteEmployees(ids: string[]) {
  await requireAdmin();
  await prisma.employee.deleteMany({ where: { id: { in: ids } } });
  revalidatePath("/employees");
  revalidatePath("/");
}

/** Revoke the old QR code (e.g. lost card) by issuing a new secret token. */
export async function regenerateQrToken(id: string) {
  await requireAdmin();
  await prisma.employee.update({ where: { id }, data: { qrToken: newQrToken() } });
  revalidatePath(`/employees/${id}`);
}
