import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createSessionValue, safeEqual, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { burnPasswordCheck, EMAIL_RE, hashPassword, PASSWORD_MIN, verifyPassword } from "@/lib/password";

const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

const fail = (error: string, status = 401, extra: Record<string, unknown> = {}) =>
  NextResponse.json({ error, ...extra }, { status });

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { email?: string; password?: string };
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  if (!EMAIL_RE.test(email) || !password || password.length > 200) return fail("invalid");

  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    // First run: no accounts yet → the first person who knows ADMIN_PASSWORD
    // creates the owner account with their own email.
    if ((await prisma.user.count()) === 0) {
      const bootstrap = process.env.ADMIN_PASSWORD ?? (process.env.NODE_ENV !== "production" ? "admin" : "");
      if (!bootstrap || !safeEqual(password, bootstrap)) {
        await burnPasswordCheck(password);
        return fail("invalid");
      }
      user = await prisma.user.create({
        data: { email, name: "Admin", role: "owner", passwordHash: await hashPassword(password), lastLoginAt: new Date() },
      });
    } else {
      await burnPasswordCheck(password);
      return fail("invalid");
    }
  } else {
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      return fail("locked", 429, { minutes: Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000) });
    }
    if (!(await verifyPassword(password, user.passwordHash))) {
      const fails = user.failedLogins + 1;
      await prisma.user.update({
        where: { id: user.id },
        data:
          fails >= MAX_FAILS
            ? { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60000) }
            : { failedLogins: fails },
      });
      return fails >= MAX_FAILS ? fail("locked", 429, { minutes: LOCK_MINUTES }) : fail("invalid", 401, { remaining: MAX_FAILS - fails });
    }
    await prisma.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() } });
  }

  const res = NextResponse.json({ ok: true, weak: password.length < PASSWORD_MIN });
  res.cookies.set(SESSION_COOKIE, await createSessionValue(user.id, user.sessionVersion), sessionCookieOptions);
  return res;
}
