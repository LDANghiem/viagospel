import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en">
      <body className="antialiased bg-[#FAF8F5] text-stone-900">
        {children}
      </body>
    </html>
  );
}