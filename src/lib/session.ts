import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { readSession, SESSION_COOKIE } from "@/lib/auth";

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
  sessionVersion: number;
}

/** Current signed-in user, checked against the DB once per request. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const s = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!s) return null;
  const u = await prisma.user.findUnique({
    where: { id: s.userId },
    select: { id: true, email: true, name: true, role: true, sessionVersion: true },
  });
  if (!u || u.sessionVersion !== s.version) return null; // revoked (password changed / user removed)
  return u;
});

export async function isAdmin(): Promise<boolean> {
  return (await getCurrentUser()) !== null;
}

/** Use at the top of every server action and route handler. */
export async function requireAdmin(): Promise<SessionUser> {
  const u = await getCurrentUser();
  if (!u) throw new Error("Unauthorized");
  return u;
}
