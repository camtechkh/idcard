"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { blankDesign, starterLandscape, starterPortrait } from "@/lib/card/starters";
import type { CardDesign } from "@/lib/card/types";
import { mmToPx } from "@/lib/card/types";

export async function createTemplate(form: FormData) {
  await requireAdmin();
  const name = form.get("name")?.toString().trim() || "គំរូកាតថ្មី";
  const kind = form.get("kind")?.toString() ?? "blank";
  const widthMm = Number(form.get("widthMm") ?? 85.6) || 85.6;
  const heightMm = Number(form.get("heightMm") ?? 54) || 54;
  const bgFront = form.get("bgFront")?.toString() || undefined;
  const bgBack = form.get("bgBack")?.toString() || undefined;
  const { primaryColor } = await getSettings();

  let design: CardDesign;
  let w = widthMm;
  let h = heightMm;
  if (kind === "starter-landscape") {
    design = starterLandscape(primaryColor);
    [w, h] = [85.6, 54];
  } else if (kind === "starter-portrait") {
    design = starterPortrait(primaryColor);
    [w, h] = [54, 85.6];
  } else {
    design = blankDesign(widthMm, heightMm);
  }
  // Uploaded card image(s) become the editable background reference.
  if (bgFront) design.front.background = { ...design.front.background, imageUrl: bgFront, imageFit: "fill", borderRadius: 0 };
  if (bgBack) design.back.background = { ...design.back.background, imageUrl: bgBack, imageFit: "fill", borderRadius: 0 };

  const t = await prisma.cardTemplate.create({
    data: {
      name,
      widthMm: w,
      heightMm: h,
      orientation: w >= h ? "landscape" : "portrait",
      design: design as object,
      isDefault: (await prisma.cardTemplate.count()) === 0,
    },
  });
  revalidatePath("/templates");
  redirect(`/designer/${t.id}`);
}

export async function saveTemplate(id: string, payload: { name: string; design: CardDesign; thumbnail?: string; widthMm: number; heightMm: number }) {
  await requireAdmin();
  // basic sanity: design dims must match the declared physical size
  const design = { ...payload.design, width: mmToPx(payload.widthMm), height: mmToPx(payload.heightMm) };
  await prisma.cardTemplate.update({
    where: { id },
    data: {
      name: payload.name.trim() || "Untitled",
      design: design as object,
      widthMm: payload.widthMm,
      heightMm: payload.heightMm,
      orientation: payload.widthMm >= payload.heightMm ? "landscape" : "portrait",
      ...(payload.thumbnail ? { thumbnail: payload.thumbnail } : {}),
    },
  });
  revalidatePath("/templates");
  return { ok: true };
}

export async function deleteTemplate(id: string) {
  await requireAdmin();
  await prisma.cardTemplate.delete({ where: { id } });
  revalidatePath("/templates");
}

export async function duplicateTemplate(id: string) {
  await requireAdmin();
  const t = await prisma.cardTemplate.findUniqueOrThrow({ where: { id } });
  await prisma.cardTemplate.create({
    data: {
      name: `${t.name} (ចម្លង)`,
      widthMm: t.widthMm,
      heightMm: t.heightMm,
      orientation: t.orientation,
      design: t.design as object,
      thumbnail: t.thumbnail,
    },
  });
  revalidatePath("/templates");
}

export async function setDefaultTemplate(id: string) {
  await requireAdmin();
  await prisma.$transaction([
    prisma.cardTemplate.updateMany({ data: { isDefault: false } }),
    prisma.cardTemplate.update({ where: { id }, data: { isDefault: true } }),
  ]);
  revalidatePath("/templates");
}
