import "server-only";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";

export const PUBLIC_FIELD_OPTIONS = [
  { key: "photo", label: "រូបថត" },
  { key: "nameKh", label: "ឈ្មោះខ្មែរ" },
  { key: "nameEn", label: "ឈ្មោះអង់គ្លេស" },
  { key: "employeeCode", label: "អត្តលេខ" },
  { key: "position", label: "មុខតំណែង" },
  { key: "department", label: "ផ្នែក" },
  { key: "gender", label: "ភេទ" },
  { key: "nationality", label: "សញ្ជាតិ" },
  { key: "joinDate", label: "ថ្ងៃចូលបម្រើការងារ" },
  { key: "expiryDate", label: "ថ្ងៃផុតកំណត់កាត" },
  { key: "phone", label: "លេខទូរស័ព្ទ" },
  { key: "email", label: "អ៊ីមែល" },
  { key: "dateOfBirth", label: "ថ្ងៃខែឆ្នាំកំណើត" },
  { key: "address", label: "អាសយដ្ឋាន" },
  { key: "salary", label: "ប្រាក់ខែ" },
] as const;

export interface AppSettings {
  companyName: string;
  companyNameKh: string;
  logoUrl: string | null;
  primaryColor: string;
  appUrl: string; // base URL encoded in QR codes; empty → auto-detect
  publicFields: string[]; // fields shown to anonymous QR scanners
  defaultValidityYears: number;
  employeeCodePrefix: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  companyName: "My Company Co., Ltd.",
  companyNameKh: "ក្រុមហ៊ុន ខ្ញុំ ឯ.ក",
  logoUrl: null,
  primaryColor: "#1d4ed8",
  appUrl: "",
  // Salary & private data hidden by default
  publicFields: ["photo", "nameKh", "nameEn", "employeeCode", "position", "department", "expiryDate"],
  defaultValidityYears: 2,
  employeeCodePrefix: "EMP-",
};

export async function getSettings(): Promise<AppSettings> {
  const row = await prisma.setting.findUnique({ where: { key: "app" } });
  return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<AppSettings>) ?? {}) };
}

export async function saveSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  const next = { ...(await getSettings()), ...patch };
  await prisma.setting.upsert({
    where: { key: "app" },
    create: { key: "app", value: next as object },
    update: { value: next as object },
  });
  return next;
}

/** Base URL for QR codes: setting → env → request host. */
export async function resolveAppUrl(s?: AppSettings): Promise<string> {
  const settings = s ?? (await getSettings());
  if (settings.appUrl) return settings.appUrl.replace(/\/$/, "");
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
