"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { newQrToken } from "@/lib/employees";
import { requireAdmin } from "@/lib/session";

const optDate = z
  .string()
  .optional()
  .transform((v) => (v ? new Date(`${v}T00:00:00.000Z`) : null));
const optStr = z
  .string()
  .optional()
  .transform((v) => (v && v.trim() ? v.trim() : null));

const EmployeeSchema = z.object({
  employeeCode: z.string().trim().min(1, "សូមបញ្ចូលអត្តលេខ"),
  nameKh: z.string().trim().min(1, "សូមបញ្ចូលឈ្មោះខ្មែរ"),
  nameEn: z.string().trim().min(1, "សូមបញ្ចូលឈ្មោះអង់គ្លេស"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  nationality: optStr,
  dateOfBirth: optDate,
  position: optStr,
  departmentId: optStr,
  salary: z
    .string()
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null))
    .refine((v) => v === null || /^\d+(\.\d{1,2})?$/.test(v), "ប្រាក់ខែមិនត្រឹមត្រូវ"),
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
  const parsed = parse(form);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "ទិន្នន័យមិនត្រឹមត្រូវ" };
  const data = parsed.data;

  const clash = await prisma.employee.findUnique({ where: { employeeCode: data.employeeCode }, select: { id: true } });
  if (clash && clash.id !== id) return { error: `អត្តលេខ ${data.employeeCode} មានរួចហើយ` };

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
