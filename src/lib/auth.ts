// Signed session cookie: "<userId>.<sessionVersion>.<expiry>.<hmac>".
// Web Crypto only, so the proxy can verify it without a database call; the
// server then checks the user + sessionVersion in the DB (see session.ts).

export const SESSION_COOKIE = "idcard_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const enc = new TextEncoder();

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) {
    if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET must be set (16+ chars)");
    return "dev-only-secret-change-me-please";
  }
  return s;
}

async function hmac(data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return Buffer.from(sig).toString("base64url");
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function createSessionValue(userId: string, version: number): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE;
  const payload = `${userId}.${version}.${exp}`;
  return `${payload}.${await hmac(payload)}`;
}

export async function readSession(value: string | undefined | null): Promise<{ userId: string; version: number } | null> {
  if (!value) return null;
  const parts = value.split(".");
  if (parts.length !== 4) return null;
  const [userId, ver, expStr, sig] = parts;
  const exp = Number(expStr);
  const version = Number(ver);
  if (!userId || !Number.isFinite(exp) || !Number.isInteger(version) || exp < Date.now() / 1000) return null;
  if (!safeEqual(sig, await hmac(`${userId}.${ver}.${expStr}`))) return null;
  return { userId, version };
}

export async function verifySessionValue(value: string | undefined | null): Promise<boolean> {
  return (await readSession(value)) !== null;
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE,
};
