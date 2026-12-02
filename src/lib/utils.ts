import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Current time for request-scoped server rendering (server components render once per request). */
export function requestTime(): number {
  return Date.now();
}

export function formatDate(d: Date | string | null | undefined): string {
  if (!d) return "";
  const date = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(date.getTime())) return "";
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${date.getUTCFullYear()}`;
}

export function toDateInput(d: Date | string | null | undefined): string {
  if (!d) return "";
  const date = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

const KH_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];
export function toKhmerDigits(s: string): string {
  return s.replace(/[0-9]/g, (d) => KH_DIGITS[Number(d)]);
}

export const GENDER_LABEL: Record<string, { kh: string; en: string }> = {
  MALE: { kh: "ប្រុស", en: "Male" },
  FEMALE: { kh: "ស្រី", en: "Female" },
  OTHER: { kh: "ផ្សេងៗ", en: "Other" },
};

export const STATUS_LABEL: Record<string, { kh: string; en: string; color: string }> = {
  ACTIVE: { kh: "កំពុងបម្រើការងារ", en: "Active", color: "bg-emerald-100 text-emerald-800" },
  ON_LEAVE: { kh: "ច្បាប់ឈប់សម្រាក", en: "On leave", color: "bg-amber-100 text-amber-800" },
  SUSPENDED: { kh: "ផ្អាក", en: "Suspended", color: "bg-orange-100 text-orange-800" },
  RESIGNED: { kh: "លាឈប់", en: "Resigned", color: "bg-zinc-200 text-zinc-700" },
};

/** "kh" | "en" key for the bilingual label maps above. */
export const lk = (lang: "km" | "en") => (lang === "km" ? "kh" : "en") as "kh" | "en";
