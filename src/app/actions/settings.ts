"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { PUBLIC_FIELD_OPTIONS, saveSettings, type ButtonStyle, type ThemeMode } from "@/lib/settings";

export async function updateSettings(_: unknown, form: FormData) {
  await requireAdmin();
  const publicFields = PUBLIC_FIELD_OPTIONS.map((o) => o.key).filter((k) => form.get(`pf_${k}`) === "on");
  await saveSettings({
    companyName: form.get("companyName")?.toString() ?? "",
    companyNameKh: form.get("companyNameKh")?.toString() ?? "",
    companyTagline: form.get("companyTagline")?.toString() ?? "",
    companyTaglineKh: form.get("companyTaglineKh")?.toString() ?? "",
    companyAddress: form.get("companyAddress")?.toString() ?? "",
    companyAddressKh: form.get("companyAddressKh")?.toString() ?? "",
    companyPhone: form.get("companyPhone")?.toString() ?? "",
    companyEmail: form.get("companyEmail")?.toString() ?? "",
    logoUrl: form.get("logoUrl")?.toString() || null,
    signatureUrl: form.get("signatureUrl")?.toString() || null,
    stampUrl: form.get("stampUrl")?.toString() || null,
    issuePlace: form.get("issuePlace")?.toString().trim() ?? "",
    issuePlaceKh: form.get("issuePlaceKh")?.toString().trim() ?? "",
    signerName: form.get("signerName")?.toString().trim() ?? "",
    signerTitle: form.get("signerTitle")?.toString().trim() ?? "",
    signerTitleKh: form.get("signerTitleKh")?.toString().trim() ?? "",
    primaryColor: /^#[0-9a-fA-F]{6}$/.test(form.get("primaryColor")?.toString() ?? "") ? form.get("primaryColor")!.toString() : "#1d4ed8",
    appName: form.get("appName")?.toString().trim().slice(0, 80) || "Employee ID Card System",
    theme: (["light", "dark", "system"].includes(String(form.get("theme"))) ? String(form.get("theme")) : "light") as ThemeMode,
    buttonStyle: (["rounded", "sharp", "pill"].includes(String(form.get("buttonStyle"))) ? String(form.get("buttonStyle")) : "rounded") as ButtonStyle,
    faviconUrl: form.get("faviconUrl")?.toString() || null,
    appUrl: form.get("appUrl")?.toString().trim() ?? "",
    employeeCodePrefix: form.get("employeeCodePrefix")?.toString() ?? "EMP-",
    defaultValidityYears: Number(form.get("defaultValidityYears") ?? 2) || 2,
    publicFields,
  });
  revalidatePath("/", "layout");
  return { ok: true, at: Date.now() };
}

export async function addDepartment(form: FormData) {
  await requireAdmin();
  const name = form.get("name")?.toString().trim();
  const nameKh = form.get("nameKh")?.toString().trim() || null;
  if (!name) return;
  await prisma.department.upsert({ where: { name }, create: { name, nameKh }, update: { nameKh } });
  revalidatePath("/settings");
}

export async function deleteDepartment(id: string) {
  await requireAdmin();
  await prisma.department.delete({ where: { id } });
  revalidatePath("/settings");
}

export async function recordIssuedCards(employeeIds: string[], templateId: string, format: string) {
  await requireAdmin();
  if (!employeeIds.length) return;
  await prisma.issuedCard.createMany({ data: employeeIds.map((employeeId) => ({ employeeId, templateId, format })) });
  revalidatePath("/");
}
