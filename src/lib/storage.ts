import "server-only";
import { put } from "@vercel/blob";
import { nanoid } from "nanoid";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/**
 * Store an uploaded image. Uses Vercel Blob when BLOB_READ_WRITE_TOKEN is set
 * (production); otherwise writes to /public/uploads for local development.
 */
export async function storeImage(file: File, folder: "photos" | "templates" | "logos" | "assets"): Promise<string> {
  if (!ALLOWED.has(file.type)) throw new Error("ប្រភេទឯកសារមិនត្រូវបានអនុញ្ញាត (PNG, JPG, WEBP, GIF)");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("ឯកសារធំពេក (អតិបរមា 4MB)");

  const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
  const name = `${folder}/${Date.now()}-${nanoid(10)}.${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(name, file, { access: "public", contentType: file.type });
    return blob.url;
  }
  if (process.env.VERCEL) {
    throw new Error("សូមភ្ជាប់ Vercel Blob (BLOB_READ_WRITE_TOKEN) ដើម្បី Upload រូបភាព");
  }
  const dir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(process.cwd(), "public", "uploads", name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
