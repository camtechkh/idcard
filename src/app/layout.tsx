import type { Metadata } from "next";
import { GOOGLE_FONTS_HREF } from "@/lib/card/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Employee ID Card System",
  description: "រចនា និងបង្កើតកាតសម្គាល់បុគ្គលិក",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="km">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
