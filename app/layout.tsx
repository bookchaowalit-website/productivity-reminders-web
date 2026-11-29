import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { socialCard } from "../lib/social-card";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

const SOCIAL_CARD = socialCard("https://reminders.bookchaowalit.com");

export const metadata: Metadata = {
  title: "Reminders | Bookchaowalit",
  description: "A quiet local reminder board.",
  openGraph: { type: "website", url: "/", title: "Reminders | Bookchaowalit", description: "A quiet local reminder board.", ...SOCIAL_CARD.openGraph },
  twitter: SOCIAL_CARD.twitter,
  metadataBase: new URL("https://reminders.bookchaowalit.com"),
  alternates: { canonical: "/" },
  authors: [{ name: "Bookchaowalit", url: "https://bookchaowalit.com" }],
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geistSans.variable}>
      <body>{children}</body>
    </html>
  );
}
