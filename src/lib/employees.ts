import "server-only";
import { customAlphabet } from "nanoid";
import type { Prisma } from "@/generated/prisma/client";
import type { EmployeeDTO } from "@/lib/card/fields";

// 24 chars from a 62-char alphabet ≈ 143 bits – unguessable, not derived from the employee ID.
export const newQrToken = customAlphabet("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz", 24);

export type EmployeeWithDept = Prisma.EmployeeGetPayload<{ include: { department: true } }>;

export function toDTO(e: EmployeeWithDept): EmployeeDTO {
  return {
    id: e.id,
    employeeCode: e.employeeCode,
    photoUrl: e.photoUrl,
    nameKh: e.nameKh,
    nameEn: e.nameEn,
    gender: e.gender,
    nationality: e.nationality,
    dateOfBirth: e.dateOfBirth?.toISOString() ?? null,
    position: e.position,
    positionKh: e.positionKh,
    department: e.department?.name ?? null,
    departmentKh: e.department?.nameKh ?? null,
    address: e.address,
    phone: e.phone,
    email: e.email,
    joinDate: e.joinDate?.toISOString() ?? null,
    expiryDate: e.expiryDate?.toISOString() ?? null,
    status: e.status,
    qrToken: e.qrToken,
  };
}
