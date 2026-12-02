import type { Metadata, Viewport } from "next";
import { I18nProvider } from "@/lib/i18n/client";
import { getLang } from "@/lib/i18n/server";
import { getSettings, type ButtonStyle } from "@/lib/settings";
import "./fonts.css";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const icon = s.faviconUrl || s.logoUrl || "/favicon.ico";
  return {
    title: { default: s.appName, template: `%s · ${s.appName}` },
    description: "Employee ID card designer · រចនា និងបង្កើតកាតសម្គាល់បុគ្គលិក",
    icons: { icon, shortcut: icon, apple: icon },
    robots: { index: false, follow: false },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const s = await getSettings();
  return { themeColor: s.primaryColor };
}

const RADII: Record<ButtonStyle, { btn: string; ui: string; card: string }> = {
  sharp: { btn: "4px", ui: "4px", card: "6px" },
  rounded: { btn: "10px", ui: "10px", card: "14px" },
  pill: { btn: "9999px", ui: "12px", card: "20px" },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [lang, s] = await Promise.all([getLang(), getSettings()]);
  const r = RADII[s.buttonStyle] ?? RADII.rounded;
  const style = { "--brand": s.primaryColor, "--r-btn": r.btn, "--r-ui": r.ui, "--r-card": r.card } as React.CSSProperties;
  return (
    <html lang={lang} className={s.theme === "dark" ? "dark" : undefined} style={style} suppressHydrationWarning>
      <head>
        {s.theme === "system" && (
          // follow the device's light/dark preference before first paint
          <script
            dangerouslySetInnerHTML={{
              __html: "try{var m=matchMedia('(prefers-color-scheme: dark)');var a=function(){document.documentElement.classList.toggle('dark',m.matches)};a();m.addEventListener('change',a)}catch(e){}",
            }}
          />
        )}
      </head>
      <body className="antialiased">
        <I18nProvider lang={lang}>{children}</I18nProvider>
      </body>
    </html>
  );
}
