import { requireAdmin } from "@/lib/session";
import { NextResponse } from "next/server";
import { storeImage } from "@/lib/storage";

const FOLDERS = ["photos", "templates", "logos", "assets"] as const;

export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const form = await req.formData();
    const file = form.get("file");
    const folder = String(form.get("folder") ?? "assets");
    if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
    if (!FOLDERS.includes(folder as (typeof FOLDERS)[number])) {
      return NextResponse.json({ error: "Bad folder" }, { status: 400 });
    }
    const url = await storeImage(file, folder as (typeof FOLDERS)[number]);
    return NextResponse.json({ url });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
