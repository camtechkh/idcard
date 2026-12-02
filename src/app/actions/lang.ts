"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { LANG_COOKIE } from "@/lib/i18n/server";

export async function setLang(lang: "km" | "en") {
  (await cookies()).set(LANG_COOKIE, lang === "en" ? "en" : "km", {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}
