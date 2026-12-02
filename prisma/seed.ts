// Demo data: departments, a few employees and the two starter templates.
// Run with:  npm run db:seed
import "dotenv/config";
import { customAlphabet } from "nanoid";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";
import { starterLandscape, starterPortrait } from "../src/lib/card/starters";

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
    ["EMP-0001", "សុខ សុភា", "SOK SOPHEA", "FEMALE", "Accountant", "Finance"],
    ["EMP-0002", "ចាន់ ដារ៉ា", "CHAN DARA", "MALE", "HR Manager", "Human Resources"],
    ["EMP-0003", "លី ម៉េងហុង", "LY MENGHONG", "MALE", "Software Engineer", "IT"],
    ["EMP-0004", "ហេង ស្រីនិច", "HENG SREYNICH", "FEMALE", "Sales Executive", "Sales"],
  ] as const;
  for (const [code, kh, en, gender, position, dept] of people) {
    await prisma.employee.upsert({
      where: { employeeCode: code },
      update: {},
      create: {
        employeeCode: code,
        nameKh: kh,
        nameEn: en,
        gender,
        position,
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
    await prisma.cardTemplate.create({
      data: { name: "គំរូផ្តេក (Landscape)", widthMm: 85.6, heightMm: 54, orientation: "landscape", design: starterLandscape() as object, isDefault: true },
    });
    await prisma.cardTemplate.create({
      data: { name: "គំរូបញ្ឈរ (Portrait)", widthMm: 54, heightMm: 85.6, orientation: "portrait", design: starterPortrait() as object },
    });
  }
  console.log("Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
