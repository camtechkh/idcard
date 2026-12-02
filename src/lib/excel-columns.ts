// Excel import columns: key → header shown in the sample file. Headers in either
// language (or the raw key) are accepted on import.
export const EXCEL_COLUMNS: { key: string; header: string; aliases: string[]; required?: boolean; width?: number }[] = [
  { key: "employeeCode", header: "អត្តលេខ / Employee ID", aliases: ["employee id", "id", "code", "អត្តលេខ"], required: true, width: 18 },
  { key: "nameKh", header: "ឈ្មោះខ្មែរ / Khmer Name", aliases: ["khmer name", "ឈ្មោះខ្មែរ", "name kh"], required: true, width: 22 },
  { key: "nameEn", header: "ឈ្មោះអង់គ្លេស / English Name", aliases: ["english name", "name", "ឈ្មោះអង់គ្លេស", "name en"], required: true, width: 24 },
  { key: "gender", header: "ភេទ / Gender", aliases: ["gender", "sex", "ភេទ"], width: 12 },
  { key: "nationality", header: "សញ្ជាតិ / Nationality", aliases: ["nationality", "សញ្ជាតិ"], width: 16 },
  { key: "dateOfBirth", header: "ថ្ងៃខែឆ្នាំកំណើត / Date of Birth", aliases: ["date of birth", "dob", "birthday", "ថ្ងៃខែឆ្នាំកំណើត"], width: 20 },
  { key: "position", header: "មុខតំណែង / Position", aliases: ["position", "title", "job title", "មុខតំណែង"], width: 20 },
  { key: "positionKh", header: "មុខតំណែង (ខ្មែរ) / Position (Khmer)", aliases: ["position kh", "position (khmer)", "មុខតំណែងខ្មែរ"], width: 20 },
  { key: "department", header: "ផ្នែក / Department", aliases: ["department", "dept", "ផ្នែក", "ផ្នែកការងារ"], width: 18 },
  { key: "salary", header: "ប្រាក់ខែ / Salary", aliases: ["salary", "ប្រាក់ខែ"], width: 12 },
  { key: "address", header: "អាសយដ្ឋាន / Address", aliases: ["address", "អាសយដ្ឋាន"], width: 30 },
  { key: "phone", header: "ទូរស័ព្ទ / Phone", aliases: ["phone", "tel", "mobile", "ទូរស័ព្ទ", "លេខទូរស័ព្ទ"], width: 16 },
  { key: "email", header: "អ៊ីមែល / Email", aliases: ["email", "e-mail", "អ៊ីមែល"], width: 24 },
  { key: "joinDate", header: "ថ្ងៃចូលបម្រើការងារ / Join Date", aliases: ["join date", "start date", "hire date", "ថ្ងៃចូលបម្រើការងារ"], width: 20 },
  { key: "expiryDate", header: "ថ្ងៃផុតកំណត់កាត / Card Expiry", aliases: ["card expiry", "expiry date", "expiry", "ថ្ងៃផុតកំណត់"], width: 20 },
  { key: "status", header: "ស្ថានភាព / Status", aliases: ["status", "ស្ថានភាព"], width: 14 },
  { key: "photoUrl", header: "តំណរូបថត / Photo URL", aliases: ["photo url", "photo", "រូបថត"], width: 30 },
];

export function normalizeHeader(h: string): string {
  return h.toString().trim().toLowerCase().replace(/\s+/g, " ");
}

export function headerToKey(h: string): string | null {
  const n = normalizeHeader(h);
  for (const c of EXCEL_COLUMNS) {
    if (normalizeHeader(c.header) === n || c.key.toLowerCase() === n || c.aliases.includes(n)) return c.key;
    // also match either half of "ខ្មែរ / English"
    if (normalizeHeader(c.header).split(" / ").includes(n)) return c.key;
  }
  return null;
}

export function parseGender(v: string): "MALE" | "FEMALE" | "OTHER" {
  const s = v.trim().toLowerCase();
  if (["f", "female", "ស្រី", "woman"].includes(s)) return "FEMALE";
  if (["m", "male", "ប្រុស", "man"].includes(s)) return "MALE";
  return s ? "OTHER" : "MALE";
}

export function parseStatus(v: string): "ACTIVE" | "ON_LEAVE" | "SUSPENDED" | "RESIGNED" {
  const s = v.trim().toLowerCase();
  if (["on leave", "on_leave", "leave", "ច្បាប់", "ច្បាប់ឈប់សម្រាក"].includes(s)) return "ON_LEAVE";
  if (["suspended", "ផ្អាក"].includes(s)) return "SUSPENDED";
  if (["resigned", "inactive", "លាឈប់"].includes(s)) return "RESIGNED";
  return "ACTIVE";
}
