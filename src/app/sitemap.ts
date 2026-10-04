import type { MetadataRoute } from "next";
import { db } from "@/server/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const routes = ["", "/free-fire", "/pubg-mobile", "/redeem-codes", "/gaming-guides", "/gaming-events", "/giveaways", "/spin-and-win", "/about", "/contact", "/privacy", "/terms", "/cookies", "/disclaimer"];
  const staticEntries = routes.map((route) => ({ url: `${baseUrl}${route}`, changeFrequency: route === "" ? "daily" as const : "weekly" as const, priority: route === "" ? 1 : 0.7 }));
  if (!process.env.DATABASE_URL) return staticEntries;
  const articles = await db.article.findMany({ where: { status: "PUBLISHED", publishedAt: { not: null } }, select: { slug: true, updatedAt: true } });
  return [...staticEntries, ...articles.map((article) => ({ url: `${baseUrl}/articles/${article.slug}`, lastModified: article.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 }))];
}
