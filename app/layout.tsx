// File: app/layout.tsx
// What it does: Loads Google Fonts (Merriweather serif + Plus Jakarta Sans) and
//               sets ViaGospel SEO metadata for Google, Zalo, and iMessage.

import type { Metadata } from "next";
import { Merriweather, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const merriweather = Merriweather({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "700"],
  variable: "--font-serif",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "ViaGospel — Catholic Daily Mass Readings Made Plain (EN / VN)",
  description:
    "Understand today's Catholic Mass reading in 30 seconds and explain it in everyday conversation. Bilingual English & Vietnamese daily bridge for families.",
  openGraph: {
    title: "ViaGospel — Catholic Daily Bridge",
    description:
      "Plain-language Catholic daily Mass summaries, 'How to Explain It to a Friend,' and a 2-sentence Scripture quick ask in English and Vietnamese.",
    url: "https://viagospel.com",
    siteName: "ViaGospel",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${merriweather.variable} ${plusJakarta.variable}`}>
      <body className="font-sans antialiased bg-[#FBF9F5] text-stone-900">
        {children}
      </body>
    </html>
  );
}