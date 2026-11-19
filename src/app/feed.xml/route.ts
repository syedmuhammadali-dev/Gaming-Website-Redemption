import { db } from "@/server/db";

const escapeXml = (value: string) => value
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&apos;");

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const now = new Date();
  const [articles, events] = process.env.DATABASE_URL
    ? await Promise.all([
        db.article.findMany({
          where: { status: "PUBLISHED", publishedAt: { lte: now } },
          select: { title: true, slug: true, excerpt: true, publishedAt: true, updatedAt: true },
          orderBy: { publishedAt: "desc" },
          take: 30,
        }),
        db.gameEvent.findMany({
          where: { status: "PUBLISHED" },
          select: { title: true, slug: true, description: true, updatedAt: true },
          orderBy: { updatedAt: "desc" },
          take: 15,
        }),
      ])
    : [[], []];

  const items = [
    ...articles.map((article) => ({
      title: article.title,
      description: article.excerpt ?? "Read the latest gaming update from Gaming Rewards Hub.",
      url: `${baseUrl}/articles/${article.slug}`,
      date: article.publishedAt ?? article.updatedAt,
    })),
    ...events.map((event) => ({
      title: event.title,
      description: event.description,
      url: `${baseUrl}/gaming-events/${event.slug}`,
      date: event.updatedAt,
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 40);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Gaming Rewards Hub</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>Verified gaming updates, guides, events, and redeem-code information.</description>
    <language>en</language>
    <lastBuildDate>${(items[0]?.date ?? now).toUTCString()}</lastBuildDate>
    ${items.map((item) => `<item><title>${escapeXml(item.title)}</title><link>${escapeXml(item.url)}</link><guid isPermaLink="true">${escapeXml(item.url)}</guid><description>${escapeXml(item.description)}</description><pubDate>${item.date.toUTCString()}</pubDate></item>`).join("")}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
