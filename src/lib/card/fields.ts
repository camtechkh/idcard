import { formatDate, GENDER_LABEL, STATUS_LABEL } from "@/lib/utils";
import type { CardData } from "./types";

/** Fields that can be dropped onto a card as {{key}} placeholders. */
export const CARD_FIELDS: { key: string; label: string; sample: string }[] = [
  { key: "nameKh", label: "ឈ្មោះខ្មែរ", sample: "សុខ សុភា" },
  { key: "nameEn", label: "ឈ្មោះអង់គ្លេស", sample: "SOK SOPHEA" },
  { key: "employeeCode", label: "អត្តលេខ", sample: "EMP-0001" },
  { key: "position", label: "មុខតំណែង", sample: "Accountant" },
  { key: "department", label: "ផ្នែក (EN)", sample: "Finance" },
  { key: "departmentKh", label: "ផ្នែក (ខ្មែរ)", sample: "ហិរញ្ញវត្ថុ" },
  { key: "gender", label: "ភេទ (EN)", sample: "Female" },
  { key: "genderKh", label: "ភេទ (ខ្មែរ)", sample: "ស្រី" },
  { key: "nationality", label: "សញ្ជាតិ", sample: "Cambodian" },
  { key: "dateOfBirth", label: "ថ្ងៃខែឆ្នាំកំណើត", sample: "01/01/1995" },
  { key: "phone", label: "ទូរស័ព្ទ", sample: "012 345 678" },
  { key: "email", label: "អ៊ីមែល", sample: "sophea@company.com" },
  { key: "address", label: "អាសយដ្ឋាន", sample: "Phnom Penh" },
  { key: "joinDate", label: "ថ្ងៃចូលបម្រើការងារ", sample: "15/03/2024" },
  { key: "expiryDate", label: "ថ្ងៃផុតកំណត់", sample: "31/12/2027" },
  { key: "status", label: "ស្ថានភាព", sample: "Active" },
  { key: "companyName", label: "ឈ្មោះក្រុមហ៊ុន (EN)", sample: "My Company" },
  { key: "companyNameKh", label: "ឈ្មោះក្រុមហ៊ុន (ខ្មែរ)", sample: "ក្រុមហ៊ុនរបស់ខ្ញុំ" },
];

export const SAMPLE_DATA: CardData = {
  fields: Object.fromEntries(CARD_FIELDS.map((f) => [f.key, f.sample])),
  photoUrl: null,
  logoUrl: null,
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
  logoUrl: string | null;
  appUrl: string;
}

export function employeeToCardData(e: EmployeeDTO, company: CompanyInfo): CardData {
  return {
    fields: {
      nameKh: e.nameKh,
      nameEn: e.nameEn,
      employeeCode: e.employeeCode,
      position: e.position ?? "",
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
      companyName: company.companyName,
      companyNameKh: company.companyNameKh,
    },
    photoUrl: e.photoUrl,
    logoUrl: company.logoUrl,
    qrValue: `${company.appUrl.replace(/\/$/, "")}/v/${e.qrToken}`,
  };
}
