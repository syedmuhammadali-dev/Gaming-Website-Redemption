import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AdSenseScript } from "@/components/ads";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Gaming Rewards Hub", template: "%s | Gaming Rewards Hub" },
  description: "Verified gaming updates, redeem-code information, guides, and events for players.",
  openGraph: { type: "website", siteName: "Gaming Rewards Hub", title: "Gaming Rewards Hub", description: "Verified gaming updates, redeem-code information, guides, and events for players." },
  twitter: { card: "summary_large_image", title: "Gaming Rewards Hub", description: "Verified gaming updates, redeem-code information, guides, and events for players." },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col"><AdSenseScript />{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "Gaming Rewards Hub", url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000", potentialAction: { "@type": "SearchAction", target: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/search?q={search_term_string}`, "query-input": "required name=search_term_string" } }).replace(/</g, "\\u003c") }} /></body>
    </html>
  );
}
