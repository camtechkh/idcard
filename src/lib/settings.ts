import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import type { CompanyInfo } from "@/lib/card/fields";

export const PUBLIC_FIELD_OPTIONS = [
  { key: "photo" },
  { key: "nameKh" },
  { key: "nameEn" },
  { key: "employeeCode" },
  { key: "position" },
  { key: "department" },
  { key: "gender" },
  { key: "nationality" },
  { key: "joinDate" },
  { key: "expiryDate" },
  { key: "phone" },
  { key: "email" },
  { key: "dateOfBirth" },
  { key: "address" },
  { key: "salary" },
] as const;

export type ThemeMode = "light" | "dark" | "system";
export type ButtonStyle = "rounded" | "sharp" | "pill";

export interface AppSettings {
  appName: string;
  theme: ThemeMode;
  buttonStyle: ButtonStyle;
  faviconUrl: string | null;
  companyName: string;
  companyNameKh: string;
  companyTagline: string;
  companyTaglineKh: string;
  companyAddress: string;
  companyAddressKh: string;
  companyPhone: string;
  companyEmail: string;
  logoUrl: string | null;
  signatureUrl: string | null;
  stampUrl: string | null;
  issuePlace: string;
  issuePlaceKh: string;
  signerName: string;
  signerTitle: string;
  signerTitleKh: string;
  primaryColor: string;
  appUrl: string; // base URL encoded in QR codes; empty → auto-detect
  publicFields: string[]; // fields shown to anonymous QR scanners
  defaultValidityYears: number;
  employeeCodePrefix: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  appName: "Employee ID Card System",
  theme: "light",
  buttonStyle: "rounded",
  faviconUrl: null,
  companyName: "My Company Co., Ltd.",
  companyNameKh: "ក្រុមហ៊ុន ខ្ញុំ ឯ.ក",
  companyTagline: "Your tagline goes here",
  companyTaglineKh: "ពាក្យស្លោកក្រុមហ៊ុន",
  companyAddress: "No. 12, Street 34, Phnom Penh",
  companyAddressKh: "ផ្ទះលេខ ១២ ផ្លូវ ៣៤ រាជធានីភ្នំពេញ",
  companyPhone: "023 000 000",
  companyEmail: "info@company.com",
  logoUrl: null,
  signatureUrl: null,
  stampUrl: null,
  issuePlace: "Phnom Penh",
  issuePlaceKh: "ភ្នំពេញ",
  signerName: "",
  signerTitle: "General Manager",
  signerTitleKh: "អគ្គនាយក",
  primaryColor: "#1d4ed8",
  appUrl: "",
  // Salary & private data hidden by default
  publicFields: ["photo", "nameKh", "nameEn", "employeeCode", "position", "department", "expiryDate"],
  defaultValidityYears: 2,
  employeeCodePrefix: "EMP-",
};

/** Settings row, read once per request (React cache). */
export const getSettings = cache(async (): Promise<AppSettings> => {
  const row = await prisma.setting.findUnique({ where: { key: "app" } });
  return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<AppSettings>) ?? {}) };
});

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

export async function getCompanyInfo(s?: AppSettings): Promise<CompanyInfo> {
  const settings = s ?? (await getSettings());
  return {
    companyName: settings.companyName,
    companyNameKh: settings.companyNameKh,
    companyTagline: settings.companyTagline,
    companyTaglineKh: settings.companyTaglineKh,
    companyAddress: settings.companyAddress,
    companyAddressKh: settings.companyAddressKh,
    companyPhone: settings.companyPhone,
    companyEmail: settings.companyEmail,
    logoUrl: settings.logoUrl,
    signatureUrl: settings.signatureUrl,
    stampUrl: settings.stampUrl,
    issuePlace: settings.issuePlace,
    issuePlaceKh: settings.issuePlaceKh,
    signerName: settings.signerName,
    signerTitle: settings.signerTitle,
    signerTitleKh: settings.signerTitleKh,
    appUrl: await resolveAppUrl(settings),
  };
}
