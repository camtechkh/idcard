import type { Metadata } from "next";
import { I18nProvider } from "@/lib/i18n/client";
import { getLang } from "@/lib/i18n/server";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Employee ID Card System",
  description: "Employee ID card designer · រចនា និងបង្កើតកាតសម្គាល់បុគ្គលិក",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang();
  return (
    <html lang={lang}>
      <body className="antialiased">
        <I18nProvider lang={lang}>{children}</I18nProvider>
      </body>
    </html>
  );
}
