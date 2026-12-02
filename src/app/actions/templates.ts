"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { blankDesign, starterLandscape, starterPortrait } from "@/lib/card/starters";
import { buildPreset, PRESETS, type Orientation } from "@/lib/card/presets";
import { DATA_LAYOUTS, type DataLayout } from "@/lib/card/layouts";
import { getT } from "@/lib/i18n/server";
import type { CardDesign } from "@/lib/card/types";
import { mmToPx } from "@/lib/card/types";

export async function createTemplate(form: FormData) {
  await requireAdmin();
  const name = form.get("name")?.toString().trim() || "New template";
  const kind = form.get("kind")?.toString() ?? "blank";
  const widthMm = Number(form.get("widthMm") ?? 85.6) || 85.6;
  const heightMm = Number(form.get("heightMm") ?? 54) || 54;
  const bgFront = form.get("bgFront")?.toString() || undefined;
  const bgBack = form.get("bgBack")?.toString() || undefined;
  const { primaryColor } = await getSettings();

  let design: CardDesign;
  let w = widthMm;
  let h = heightMm;
  const preset = kind.match(/^preset:(\d\d):(landscape|portrait)(?::(classic|bilingual|compact))?$/);
  if (preset) {
    design = buildPreset(preset[1], preset[2] as Orientation, (preset[3] as DataLayout) ?? "classic")!;
    [w, h] = preset[2] === "landscape" ? [85.6, 54] : [54, 85.6];
  } else if (kind === "starter-landscape") {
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

  const created = await prisma.cardTemplate.create({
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
  redirect(`/designer/${created.id}`);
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
      name: `${t.name} ${(await getT()).t("tpl.copySuffix")}`,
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

const LAYOUT_NAMES: Record<DataLayout, { km: string; en: string }> = {
  classic: { km: "ធម្មតា", en: "Classic" },
  bilingual: { km: "ពីរភាសា", en: "Bilingual" },
  compact: { km: "សង្ខេប", en: "Compact" },
};

/** Add all 10 preset styles in both orientations (20 templates). */
export async function installAllPresets(layout: DataLayout = "classic") {
  await requireAdmin();
  if (!DATA_LAYOUTS.includes(layout)) layout = "classic";
  const { lang } = await getT();
  const hasAny = (await prisma.cardTemplate.count()) > 0;
  let n = 0;
  for (const p of PRESETS) {
    for (const o of ["landscape", "portrait"] as Orientation[]) {
      const landscape = o === "landscape";
      await prisma.cardTemplate.create({
        data: {
          name: `${lang === "km" ? "ម៉ូត" : "Style"} ${p.id} · ${lang === "km" ? p.km : p.en} (${landscape ? (lang === "km" ? "ផ្តេក" : "Landscape") : lang === "km" ? "បញ្ឈរ" : "Portrait"}${layout === "classic" ? "" : ` · ${LAYOUT_NAMES[layout][lang]}`})`,
          widthMm: landscape ? 85.6 : 54,
          heightMm: landscape ? 54 : 85.6,
          orientation: o,
          design: buildPreset(p.id, o, layout) as object,
          isDefault: !hasAny && n === 0,
        },
      });
      n++;
    }
  }
  revalidatePath("/templates");
  return n;
}

/** Store a preview image generated in the browser (templates created in bulk have none yet). */
export async function saveTemplateThumbnail(id: string, thumbnail: string) {
  await requireAdmin();
  if (!/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(thumbnail) || thumbnail.length > 400_000) {
    throw new Error("Invalid thumbnail");
  }
  await prisma.cardTemplate.updateMany({ where: { id, thumbnail: null }, data: { thumbnail } });
}
