import { NextResponse } from "next/server";

// Same-origin image proxy so the canvas can export images stored on Vercel Blob
// / Cloudinary without CORS taint. Only allow-listed hosts are fetched.
const ALLOWED_HOST_SUFFIXES = [".public.blob.vercel-storage.com", ".blob.vercel-storage.com", "res.cloudinary.com"];

export async function GET(req: Request) {
  const u = new URL(req.url).searchParams.get("u");
  if (!u) return NextResponse.json({ error: "missing u" }, { status: 400 });
  let target: URL;
  try {
    target = new URL(u);
  } catch {
    return NextResponse.json({ error: "bad url" }, { status: 400 });
  }
  const extra = (process.env.IMAGE_PROXY_HOSTS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const ok =
    target.protocol === "https:" &&
    [...ALLOWED_HOST_SUFFIXES, ...extra].some((s) => target.hostname === s.replace(/^\./, "") || target.hostname.endsWith(s));
  if (!ok) return NextResponse.json({ error: "host not allowed" }, { status: 403 });

  const res = await fetch(target, { cache: "force-cache" });
  if (!res.ok) return NextResponse.json({ error: "fetch failed" }, { status: 502 });
  const type = res.headers.get("content-type") ?? "application/octet-stream";
  if (!type.startsWith("image/")) return NextResponse.json({ error: "not an image" }, { status: 415 });
  return new NextResponse(res.body, {
    headers: { "content-type": type, "cache-control": "public, max-age=31536000, immutable" },
  });
}
