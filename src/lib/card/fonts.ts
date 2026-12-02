// Fonts available in the designer. Google fonts are loaded from the CSS link in
// the root layout. "Khmer OS …" fonts are used only if installed on the
// computer that opens the designer / exports the card.
export const FONT_OPTIONS: { family: string; label: string; google?: boolean }[] = [
  { family: "Kantumruy Pro", label: "Kantumruy Pro (ខ្មែរ)", google: true },
  { family: "Battambang", label: "Battambang (ខ្មែរ)", google: true },
  { family: "Moul", label: "Moul (ខ្មែរ ក្បាលអក្សរ)", google: true },
  { family: "Koulen", label: "Koulen (ខ្មែរ ក្បាលអក្សរ)", google: true },
  { family: "Noto Sans Khmer", label: "Noto Sans Khmer", google: true },
  { family: "Hanuman", label: "Hanuman (ខ្មែរ)", google: true },
  { family: "Siemreap", label: "Siemreap (ខ្មែរ)", google: true },
  { family: "Khmer OS Siemreap", label: "Khmer OS Siemreap (ត្រូវដំឡើងលើម៉ាស៊ីន)" },
  { family: "Khmer OS Muol Light", label: "Khmer OS Muol Light (ត្រូវដំឡើងលើម៉ាស៊ីន)" },
  { family: "Khmer OS Battambang", label: "Khmer OS Battambang (ត្រូវដំឡើងលើម៉ាស៊ីន)" },
  { family: "Inter", label: "Inter", google: true },
  { family: "Roboto", label: "Roboto", google: true },
  { family: "Montserrat", label: "Montserrat", google: true },
  { family: "Arial", label: "Arial" },
];

export const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Battambang:wght@400;700&family=Hanuman:wght@400;700&family=Inter:wght@400;600;700&family=Kantumruy+Pro:ital,wght@0,400;0,600;0,700;1,400&family=Koulen&family=Montserrat:wght@400;600;700&family=Moul&family=Noto+Sans+Khmer:wght@400;700&family=Roboto:wght@400;700&family=Siemreap&display=swap";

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
