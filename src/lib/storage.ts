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

  // Trust the bytes, not the browser-supplied type: check the file signature.
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const sniffed = sniffImage(head);
  if (!sniffed) throw new Error("ឯកសារនេះមិនមែនជារូបភាពត្រឹមត្រូវ / Not a valid image file");
  const ext = sniffed;
  const name = `${folder}/${Date.now()}-${nanoid(10)}.${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(name, file, { access: "public", contentType: `image/${sniffed === "jpg" ? "jpeg" : sniffed}`, cacheControlMaxAge: 31536000 });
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

function sniffImage(b: Uint8Array): "png" | "jpg" | "gif" | "webp" | null {
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return "gif";
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "webp";
  return null;
}
