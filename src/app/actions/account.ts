"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { createSessionValue, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { EMAIL_RE, hashPassword, PASSWORD_MIN, verifyPassword } from "@/lib/password";
import { requireAdmin } from "@/lib/session";

export type AccountState = { error?: string; ok?: boolean; at?: number } | null;

/** Change own password. Signs out every other device (sessionVersion bump). */
export async function changePassword(_: AccountState, form: FormData): Promise<AccountState> {
  const me = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (next.length < PASSWORD_MIN) return { error: "acc.err.short" };
  if (next !== confirm) return { error: "acc.err.mismatch" };
  const u = await prisma.user.findUniqueOrThrow({ where: { id: me.id } });
  if (!(await verifyPassword(current, u.passwordHash))) return { error: "acc.err.current" };
  const updated = await prisma.user.update({
    where: { id: me.id },
    data: { passwordHash: await hashPassword(next), sessionVersion: { increment: 1 } },
  });
  (await cookies()).set(SESSION_COOKIE, await createSessionValue(updated.id, updated.sessionVersion), sessionCookieOptions);
  return { ok: true, at: Date.now() };
}

export async function updateProfile(_: AccountState, form: FormData): Promise<AccountState> {
  const me = await requireAdmin();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim() || null;
  if (!EMAIL_RE.test(email)) return { error: "acc.err.email" };
  const clash = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (clash && clash.id !== me.id) return { error: "acc.err.exists" };
  await prisma.user.update({ where: { id: me.id }, data: { email, name } });
  revalidatePath("/settings");
  return { ok: true, at: Date.now() };
}

export async function addAdmin(_: AccountState, form: FormData): Promise<AccountState> {
  await requireAdmin();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim() || null;
  const password = String(form.get("password") ?? "");
  if (!EMAIL_RE.test(email)) return { error: "acc.err.email" };
  if (password.length < PASSWORD_MIN) return { error: "acc.err.short" };
  if (await prisma.user.findUnique({ where: { email } })) return { error: "acc.err.exists" };
  await prisma.user.create({ data: { email, name, passwordHash: await hashPassword(password) } });
  revalidatePath("/settings");
  return { ok: true, at: Date.now() };
}

export async function removeAdmin(id: string) {
  const me = await requireAdmin();
  if (id === me.id) throw new Error("Cannot remove yourself");
  if ((await prisma.user.count()) <= 1) throw new Error("At least one admin is required");
  await prisma.user.delete({ where: { id } });
  revalidatePath("/settings");
}

/** Sign out all devices for the current user (keeps this one). */
export async function signOutEverywhere() {
  const me = await requireAdmin();
  const u = await prisma.user.update({ where: { id: me.id }, data: { sessionVersion: { increment: 1 } } });
  (await cookies()).set(SESSION_COOKIE, await createSessionValue(u.id, u.sessionVersion), sessionCookieOptions);
}
