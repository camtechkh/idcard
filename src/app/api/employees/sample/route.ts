import { requireAdmin } from "@/lib/session";
import ExcelJS from "exceljs";
import { EXCEL_COLUMNS } from "@/lib/excel-columns";

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Employees");
  ws.columns = EXCEL_COLUMNS.map((c) => ({ header: c.header, key: c.key, width: c.width ?? 16 }));
  ws.getRow(1).font = { bold: true, name: "Khmer OS Siemreap", color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1D4ED8" } };
  ws.getRow(1).height = 28;
  ws.addRow({
    employeeCode: "EMP-0001",
    nameKh: "សុខ សុភា",
    nameEn: "SOK SOPHEA",
    gender: "ស្រី",
    nationality: "Cambodian",
    dateOfBirth: new Date(Date.UTC(1995, 0, 1)),
    position: "Accountant",
    positionKh: "គណនេយ្យករ",
    department: "Finance",
    salary: 650,
    address: "Phnom Penh",
    phone: "012 345 678",
    email: "sophea@company.com",
    joinDate: new Date(Date.UTC(2024, 2, 15)),
    expiryDate: new Date(Date.UTC(2027, 11, 31)),
    status: "Active",
  });
  ws.getColumn("dateOfBirth").numFmt = "dd/mm/yyyy";
  ws.getColumn("joinDate").numFmt = "dd/mm/yyyy";
  ws.getColumn("expiryDate").numFmt = "dd/mm/yyyy";
  ws.views = [{ state: "frozen", ySplit: 1 }];

  const buf = await wb.xlsx.writeBuffer();
  return new Response(buf as ArrayBuffer, {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": 'attachment; filename="employee-import-template.xlsx"',
    },
  });
}
