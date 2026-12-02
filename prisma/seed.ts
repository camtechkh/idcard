// Demo data: departments, a few employees and the two starter templates.
// Run with:  npm run db:seed
import "dotenv/config";
import { customAlphabet } from "nanoid";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";
import { PRESETS } from "../src/lib/card/presets";

const url = process.env.DATABASE_URL!;
const prisma = new PrismaClient({
  adapter: url.includes("neon.tech") ? new PrismaNeon({ connectionString: url }) : new PrismaPg({ connectionString: url }),
});
const token = customAlphabet("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz", 24);

async function main() {
  const depts = [
    { name: "Finance", nameKh: "ហិរញ្ញវត្ថុ" },
    { name: "Human Resources", nameKh: "ធនធានមនុស្ស" },
    { name: "IT", nameKh: "ព័ត៌មានវិទ្យា" },
    { name: "Sales", nameKh: "លក់" },
  ];
  const ids: Record<string, string> = {};
  for (const d of depts) {
    const r = await prisma.department.upsert({ where: { name: d.name }, create: d, update: { nameKh: d.nameKh } });
    ids[d.name] = r.id;
  }

  const people = [
    ["EMP-0001", "សុខ សុភា", "Sok Sophea", "FEMALE", "Accountant", "គណនេយ្យករ", "Finance"],
    ["EMP-0002", "ចាន់ ដារ៉ា", "Chan Dara", "MALE", "HR Manager", "ប្រធានធនធានមនុស្ស", "Human Resources"],
    ["EMP-0003", "លី ម៉េងហុង", "Ly Menghong", "MALE", "Software Engineer", "វិស្វករកម្មវិធី", "IT"],
    ["EMP-0004", "ហេង ស្រីនិច", "Heng Sreynich", "FEMALE", "Sales Executive", "មន្ត្រីផ្នែកលក់", "Sales"],
  ] as const;
  for (const [code, kh, en, gender, position, positionKh, dept] of people) {
    await prisma.employee.upsert({
      where: { employeeCode: code },
      update: {},
      create: {
        employeeCode: code,
        nameKh: kh,
        nameEn: en,
        gender,
        position,
        positionKh,
        email: `${en.split(" ")[1].toLowerCase()}@company.com`,
        dateOfBirth: new Date(Date.UTC(1992, 2, 18)),
        departmentId: ids[dept],
        nationality: "Cambodian",
        phone: "012 345 678",
        address: "Phnom Penh, Cambodia",
        joinDate: new Date(Date.UTC(2024, 0, 15)),
        expiryDate: new Date(Date.UTC(2027, 11, 31)),
        salary: "750.00",
        qrToken: token(),
      },
    });
  }

  if ((await prisma.cardTemplate.count()) === 0) {
    let first = true;
    for (const p of PRESETS) {
      for (const o of ["landscape", "portrait"] as const) {
        const l = o === "landscape";
        await prisma.cardTemplate.create({
          data: {
            name: `ម៉ូត ${p.id} · ${p.km} (${l ? "ផ្តេក" : "បញ្ឈរ"})`,
            widthMm: l ? 85.6 : 54,
            heightMm: l ? 54 : 85.6,
            orientation: o,
            design: p.build(o) as object,
            isDefault: first,
          },
        });
        first = false;
      }
    }
  }
  console.log("Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
