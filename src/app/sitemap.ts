import type { MetadataRoute } from "next";
import { db } from "@/server/db";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const routes = ["", "/free-fire", "/pubg-mobile", "/redeem-codes", "/gaming-guides", "/gaming-events", "/giveaways", "/spin-and-win", "/about", "/contact", "/privacy", "/terms", "/cookies", "/disclaimer"];
  const staticEntries: MetadataRoute.Sitemap = routes.map((route) => ({ url: `${baseUrl}${route}`, changeFrequency: route === "" ? "daily" : "weekly", priority: route === "" ? 1 : 0.7 }));
  if (!process.env.DATABASE_URL) return staticEntries;
  try {
    const now = new Date();
    const [articles, events, giveaways, codes] = await Promise.all([
      db.article.findMany({ where: { status: "PUBLISHED", publishedAt: { lte: now } }, select: { slug: true, updatedAt: true, canonicalUrl: true } }),
      db.gameEvent.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
      db.giveaway.findMany({ where: { status: { in: ["ACTIVE", "UPCOMING", "COMPLETED"] } }, select: { slug: true, updatedAt: true } }),
      db.redeemCode.findMany({ where: { verificationStatus: "VERIFIED", publishedAt: { not: null }, status: { not: "DISABLED" } }, select: { id: true, updatedAt: true } }),
    ]);
    return [
      ...staticEntries,
      // Articles whose canonical points elsewhere are left out so search engines are not given conflicting signals.
      ...articles.filter((article) => !article.canonicalUrl).map((article) => ({ url: `${baseUrl}/articles/${article.slug}`, lastModified: article.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 })),
      ...events.map((event) => ({ url: `${baseUrl}/gaming-events/${event.slug}`, lastModified: event.updatedAt, changeFrequency: "weekly" as const, priority: 0.5 })),
      ...giveaways.map((giveaway) => ({ url: `${baseUrl}/giveaways/${giveaway.slug}`, lastModified: giveaway.updatedAt, changeFrequency: "weekly" as const, priority: 0.5 })),
      ...codes.map((code) => ({ url: `${baseUrl}/redeem-codes/${code.id}`, lastModified: code.updatedAt, changeFrequency: "daily" as const, priority: 0.6 })),
    ];
  } catch (error) {
    console.error("[sitemap] database unavailable", error);
    return staticEntries;
  }
}
