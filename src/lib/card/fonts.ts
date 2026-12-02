// Fonts available in the designer. Fonts marked google:true are self-hosted via
// @fontsource (see src/app/fonts.css). "Khmer OS …" fonts are used only if installed on the
// computer that opens the designer / exports the card.
export const FONT_OPTIONS: { family: string; label: string; google?: boolean }[] = [
  { family: "Kantumruy Pro", label: "Kantumruy Pro (ខ្មែរ)", google: true },
  { family: "Battambang", label: "Battambang (ខ្មែរ)", google: true },
  { family: "Moul", label: "Moul (ខ្មែរ)", google: true },
  { family: "Koulen", label: "Koulen (ខ្មែរ)", google: true },
  { family: "Noto Sans Khmer", label: "Noto Sans Khmer", google: true },
  { family: "Hanuman", label: "Hanuman (ខ្មែរ)", google: true },
  { family: "Siemreap", label: "Siemreap (ខ្មែរ)", google: true },
  { family: "Khmer OS Siemreap", label: "Khmer OS Siemreap *" },
  { family: "Khmer OS Muol Light", label: "Khmer OS Muol Light *" },
  { family: "Khmer OS Battambang", label: "Khmer OS Battambang *" },
  { family: "Poppins", label: "Poppins", google: true },
  { family: "Inter", label: "Inter", google: true },
  { family: "Roboto", label: "Roboto", google: true },
  { family: "Montserrat", label: "Montserrat", google: true },
  { family: "Great Vibes", label: "Great Vibes (Signature)", google: true },
  { family: "Arial", label: "Arial" },
];

/** Make sure the fonts used by a design are loaded before Konva draws text. */
export async function ensureFonts(families: string[]): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  const unique = Array.from(new Set(families));
  await Promise.all(
    unique.flatMap((f) => [
      document.fonts.load(`400 32px "${f}"`, "កខគ Aa").catch(() => undefined),
      document.fonts.load(`700 32px "${f}"`, "កខគ Aa").catch(() => undefined),
    ]),
  );
}
