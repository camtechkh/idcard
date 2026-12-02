import { formatDate, GENDER_LABEL, STATUS_LABEL } from "@/lib/utils";
import type { CardData } from "./types";

/** Fields that can be dropped onto a card as {{key}} placeholders. */
export const CARD_FIELDS: { key: string; km: string; en: string; sample: string }[] = [
  { key: "nameKh", km: "ឈ្មោះខ្មែរ", en: "Khmer name", sample: "សុខ ចាន់ណា" },
  { key: "nameEn", km: "ឈ្មោះអង់គ្លេស", en: "English name", sample: "Sok Channa" },
  { key: "employeeCode", km: "អត្តលេខ", en: "Employee ID", sample: "1001" },
  { key: "position", km: "មុខតំណែង", en: "Position", sample: "Manager" },
  { key: "positionKh", km: "មុខតំណែង (ខ្មែរ)", en: "Position (Khmer)", sample: "អ្នកគ្រប់គ្រង" },
  { key: "department", km: "ផ្នែក (EN)", en: "Department (EN)", sample: "Finance" },
  { key: "departmentKh", km: "ផ្នែក (ខ្មែរ)", en: "Department (Khmer)", sample: "ហិរញ្ញវត្ថុ" },
  { key: "gender", km: "ភេទ (EN)", en: "Gender (EN)", sample: "Female" },
  { key: "genderKh", km: "ភេទ (ខ្មែរ)", en: "Gender (Khmer)", sample: "ស្រី" },
  { key: "nationality", km: "សញ្ជាតិ", en: "Nationality", sample: "Cambodian" },
  { key: "dateOfBirth", km: "ថ្ងៃខែឆ្នាំកំណើត", en: "Date of birth", sample: "18/03/1992" },
  { key: "phone", km: "ទូរស័ព្ទ", en: "Phone", sample: "000 001 001" },
  { key: "email", km: "អ៊ីមែល", en: "Email", sample: "channa1001@example.com" },
  { key: "address", km: "អាសយដ្ឋាន", en: "Address", sample: "Phnom Penh" },
  { key: "joinDate", km: "ថ្ងៃចូលបម្រើការងារ", en: "Joined date", sample: "01/01/2027" },
  { key: "expiryDate", km: "ថ្ងៃផុតកំណត់", en: "Expiry date", sample: "31/12/2028" },
  { key: "status", km: "ស្ថានភាព", en: "Status", sample: "Active" },
  { key: "companyName", km: "ឈ្មោះក្រុមហ៊ុន (EN)", en: "Company name (EN)", sample: "YOUR COMPANY" },
  { key: "companyNameKh", km: "ឈ្មោះក្រុមហ៊ុន (ខ្មែរ)", en: "Company name (Khmer)", sample: "ក្រុមហ៊ុន របស់អ្នក" },
  { key: "companyTagline", km: "ពាក្យស្លោក (EN)", en: "Tagline (EN)", sample: "Your tagline goes here" },
  { key: "companyTaglineKh", km: "ពាក្យស្លោក (ខ្មែរ)", en: "Tagline (Khmer)", sample: "ពាក្យស្លោកក្រុមហ៊ុន" },
  { key: "companyAddress", km: "អាសយដ្ឋានក្រុមហ៊ុន (EN)", en: "Company address (EN)", sample: "No. 12, Street 34, Phnom Penh" },
  { key: "companyAddressKh", km: "អាសយដ្ឋានក្រុមហ៊ុន (ខ្មែរ)", en: "Company address (Khmer)", sample: "ផ្ទះលេខ ១២ ផ្លូវ ៣៤ រាជធានីភ្នំពេញ" },
  { key: "companyPhone", km: "ទូរស័ព្ទក្រុមហ៊ុន", en: "Company phone", sample: "023 000 000" },
  { key: "companyEmail", km: "អ៊ីមែលក្រុមហ៊ុន", en: "Company email", sample: "info@company.com" },
];

export function fieldLabel(key: string, lang: "km" | "en"): string {
  const f = CARD_FIELDS.find((x) => x.key === key);
  return f ? f[lang] : key;
}

export const SAMPLE_DATA: CardData = {
  fields: Object.fromEntries(CARD_FIELDS.map((f) => [f.key, f.sample])),
  photoUrl: null,
  logoUrl: null,
  signatureUrl: null,
  qrValue: "https://example.com/v/sample",
};

export function fillPlaceholders(text: string, fields: Record<string, string>): string {
  return text.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, k: string) => fields[k] ?? "");
}

/** Shape of an employee as sent to the client (serialisable). */
export interface EmployeeDTO {
  id: string;
  employeeCode: string;
  photoUrl: string | null;
  nameKh: string;
  nameEn: string;
  gender: string;
  nationality: string | null;
  dateOfBirth: string | null;
  position: string | null;
  positionKh: string | null;
  department: string | null;
  departmentKh: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  joinDate: string | null;
  expiryDate: string | null;
  status: string;
  qrToken: string;
}

export interface CompanyInfo {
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
  appUrl: string;
}

export function companyFields(c: CompanyInfo): Record<string, string> {
  return {
    companyName: c.companyName,
    companyNameKh: c.companyNameKh,
    companyTagline: c.companyTagline,
    companyTaglineKh: c.companyTaglineKh,
    companyAddress: c.companyAddress,
    companyAddressKh: c.companyAddressKh,
    companyPhone: c.companyPhone,
    companyEmail: c.companyEmail,
  };
}

/** Sample employee + the real company details (designer preview / thumbnails). */
export function sampleCardData(c: CompanyInfo): CardData {
  return {
    ...SAMPLE_DATA,
    fields: { ...SAMPLE_DATA.fields, ...companyFields(c) },
    logoUrl: c.logoUrl,
    signatureUrl: c.signatureUrl,
  };
}

export function employeeToCardData(e: EmployeeDTO, company: CompanyInfo): CardData {
  return {
    fields: {
      nameKh: e.nameKh,
      nameEn: e.nameEn,
      employeeCode: e.employeeCode,
      position: e.position ?? "",
      positionKh: e.positionKh ?? e.position ?? "",
      department: e.department ?? "",
      departmentKh: e.departmentKh ?? e.department ?? "",
      gender: GENDER_LABEL[e.gender]?.en ?? e.gender,
      genderKh: GENDER_LABEL[e.gender]?.kh ?? e.gender,
      nationality: e.nationality ?? "",
      dateOfBirth: formatDate(e.dateOfBirth),
      phone: e.phone ?? "",
      email: e.email ?? "",
      address: e.address ?? "",
      joinDate: formatDate(e.joinDate),
      expiryDate: formatDate(e.expiryDate),
      status: STATUS_LABEL[e.status]?.en ?? e.status,
      ...companyFields(company),
    },
    photoUrl: e.photoUrl,
    logoUrl: company.logoUrl,
    signatureUrl: company.signatureUrl,
    qrValue: `${company.appUrl.replace(/\/$/, "")}/v/${e.qrToken}`,
  };
}
