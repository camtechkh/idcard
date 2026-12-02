import { requireAdmin } from "@/lib/session";
import ExcelJS from "exceljs";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { newQrToken } from "@/lib/employees";
import { headerToKey, parseGender, parseStatus } from "@/lib/excel-columns";

export const maxDuration = 60;

function cellText(v: ExcelJS.CellValue): string {
  if (v == null) return "";
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "object") {
    if ("text" in v && v.text != null) return String(v.text);
    if ("result" in v && v.result != null) return cellText(v.result as ExcelJS.CellValue);
    if ("richText" in v) return v.richText.map((r) => r.text).join("");
    if ("hyperlink" in v) return String(v.hyperlink);
  }
  return String(v).trim();
}

function parseDate(v: ExcelJS.CellValue): Date | null {
  if (v == null || v === "") return null;
  if (v instanceof Date) return v;
  if (typeof v === "number") return new Date(Math.round((v - 25569) * 86400 * 1000)); // Excel serial
  const s = cellText(v);
  const m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/); // dd/mm/yyyy
  if (m) return new Date(Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1])));
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 413 });

  const wb = new ExcelJS.Workbook();
  try {
    await wb.xlsx.load((await file.arrayBuffer()) as ArrayBuffer);
  } catch {
    return NextResponse.json({ error: "មិនអាចអានឯកសារ Excel (.xlsx) បានទេ" }, { status: 400 });
  }
  const ws = wb.worksheets[0];
  if (!ws) return NextResponse.json({ error: "Empty workbook" }, { status: 400 });

  const colKeys: Record<number, string> = {};
  ws.getRow(1).eachCell((cell, col) => {
    const k = headerToKey(cellText(cell.value));
    if (k) colKeys[col] = k;
  });
  const keys = Object.values(colKeys);
  for (const r of ["employeeCode", "nameKh", "nameEn"]) {
    if (!keys.includes(r)) return NextResponse.json({ error: `រកមិនឃើញជួរឈរ "${r}"` }, { status: 400 });
  }

  const deptCache = new Map<string, string>();
  async function deptId(name: string): Promise<string | null> {
    if (!name) return null;
    if (deptCache.has(name)) return deptCache.get(name)!;
    const d = await prisma.department.upsert({ where: { name }, create: { name }, update: {} });
    deptCache.set(name, d.id);
    return d.id;
  }

  let created = 0;
  let updated = 0;
  const errors: string[] = [];

  for (let r = 2; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    const raw: Record<string, ExcelJS.CellValue> = {};
    for (const [col, key] of Object.entries(colKeys)) raw[key] = row.getCell(Number(col)).value;
    const code = cellText(raw.employeeCode);
    if (!code) continue;
    try {
      const salaryText = cellText(raw.salary).replace(/[^0-9.]/g, "");
      const data = {
        nameKh: cellText(raw.nameKh),
        nameEn: cellText(raw.nameEn),
        gender: parseGender(cellText(raw.gender)),
        nationality: cellText(raw.nationality) || null,
        dateOfBirth: parseDate(raw.dateOfBirth),
        position: cellText(raw.position) || null,
        positionKh: cellText(raw.positionKh) || null,
        departmentId: await deptId(cellText(raw.department)),
        salary: salaryText ? salaryText : null,
        address: cellText(raw.address) || null,
        phone: cellText(raw.phone) || null,
        email: cellText(raw.email) || null,
        joinDate: parseDate(raw.joinDate),
        expiryDate: parseDate(raw.expiryDate),
        status: parseStatus(cellText(raw.status)),
        ...(cellText(raw.photoUrl) ? { photoUrl: cellText(raw.photoUrl) } : {}),
      };
      if (!data.nameKh || !data.nameEn) throw new Error("ខ្វះឈ្មោះ");
      const existing = await prisma.employee.findUnique({ where: { employeeCode: code }, select: { id: true } });
      if (existing) {
        await prisma.employee.update({ where: { id: existing.id }, data });
        updated++;
      } else {
        await prisma.employee.create({ data: { ...data, employeeCode: code, qrToken: newQrToken() } });
        created++;
      }
    } catch (e) {
      errors.push(`ជួរទី ${r} (${code}): ${(e as Error).message.split("\n").pop()}`);
    }
  }

  revalidatePath("/employees");
  revalidatePath("/");
  return NextResponse.json({ created, updated, errors });
}
