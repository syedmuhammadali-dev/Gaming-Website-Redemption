import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AdSenseScript, AdsProvider } from "@/components/ads";
import { getSiteSettings } from "@/server/settings";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const image = settings.seo_default_og_image || undefined;
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    alternates: { types: { "application/rss+xml": "/feed.xml" } },
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
    },
    title: { default: settings.seo_default_title, template: "%s | Gaming Rewards Hub" },
    description: settings.seo_default_description,
    openGraph: { type: "website", siteName: "Gaming Rewards Hub", title: settings.seo_default_title, description: settings.seo_default_description, images: image ? [image] : undefined },
    twitter: { card: "summary_large_image", title: settings.seo_default_title, description: settings.seo_default_description, images: image ? [image] : undefined },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col"><AdsProvider enabled={settings.adsense_enabled === "true"}><AdSenseScript />{children}</AdsProvider><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "Gaming Rewards Hub", url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000", potentialAction: { "@type": "SearchAction", target: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/search?q={search_term_string}`, "query-input": "required name=search_term_string" } }).replace(/</g, "\\u003c") }} /></body>
    </html>
  );
}
