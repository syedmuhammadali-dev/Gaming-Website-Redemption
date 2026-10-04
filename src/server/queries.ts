import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "@/server/db";

/** Public content queries. Failures degrade to an empty result so a database hiccup never breaks a public page build. */
async function safe<T>(label: string, query: () => Promise<T>, fallback: T): Promise<T> {
  if (!process.env.DATABASE_URL) return fallback;
  try {
    return await query();
  } catch (error) {
    console.error(`[queries] ${label} failed`, error);
    return fallback;
  }
}

/** Scheduled articles (publishedAt in the future) stay hidden until their time arrives. */
export const publishedArticleWhere = (): Prisma.ArticleWhereInput => ({ status: "PUBLISHED", publishedAt: { lte: new Date() } });

const articleCardSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  featuredImage: true,
  publishedAt: true,
  category: { select: { name: true, slug: true } },
  game: { select: { name: true, slug: true } },
} satisfies Prisma.ArticleSelect;

export type ArticleCard = Prisma.ArticleGetPayload<{ select: typeof articleCardSelect }>;

export function listArticles(options: { gameSlug?: string; categorySlug?: string; featured?: boolean; skip?: number; take?: number } = {}) {
  const where: Prisma.ArticleWhereInput = {
    ...publishedArticleWhere(),
    ...(options.gameSlug ? { game: { slug: options.gameSlug } } : {}),
    ...(options.categorySlug ? { category: { slug: options.categorySlug } } : {}),
    ...(options.featured ? { featured: true } : {}),
  };
  return safe("listArticles", async () => {
    const [items, total] = await Promise.all([
      db.article.findMany({ where, orderBy: { publishedAt: "desc" }, skip: options.skip ?? 0, take: options.take ?? 12, select: articleCardSelect }),
      db.article.count({ where }),
    ]);
    return { items, total };
  }, { items: [] as ArticleCard[], total: 0 });
}

export function trendingArticles(take = 4) {
  return safe("trendingArticles", async () => {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const grouped = await db.analyticsEvent.groupBy({ by: ["path"], where: { event: "article_view", createdAt: { gte: since }, path: { startsWith: "/articles/" } }, _count: { path: true }, orderBy: { _count: { path: "desc" } }, take });
    const slugs = grouped.map((row) => row.path?.replace("/articles/", "") ?? "").filter(Boolean);
    const trending = slugs.length ? await db.article.findMany({ where: { ...publishedArticleWhere(), slug: { in: slugs } }, select: articleCardSelect }) : [];
    const ordered = slugs.map((slug) => trending.find((article) => article.slug === slug)).filter((article): article is ArticleCard => Boolean(article));
    if (ordered.length >= take) return ordered;
    // Not enough view data yet: fill with featured, then the latest articles.
    const filler = await db.article.findMany({ where: { ...publishedArticleWhere(), id: { notIn: ordered.map((a) => a.id) } }, orderBy: [{ featured: "desc" }, { publishedAt: "desc" }], take: take - ordered.length, select: articleCardSelect });
    return [...ordered, ...filler];
  }, [] as ArticleCard[]);
}

export function latestCodes(take = 4, gameSlug?: string) {
  const now = new Date();
  return safe("latestCodes", () => db.redeemCode.findMany({
    where: { status: "ACTIVE", verificationStatus: "VERIFIED", publishedAt: { not: null }, OR: [{ expiryDate: null }, { expiryDate: { gt: now } }], ...(gameSlug ? { game: { slug: gameSlug } } : {}) },
    orderBy: { publishedAt: "desc" }, take, include: { game: { select: { name: true } } },
  }), []);
}

export function upcomingEvents(take = 3, gameSlug?: string) {
  const now = new Date();
  return safe("upcomingEvents", () => db.gameEvent.findMany({
    where: { status: "PUBLISHED", OR: [{ endDate: null, startDate: { gte: now } }, { endDate: { gte: now } }], ...(gameSlug ? { game: { slug: gameSlug } } : {}) },
    orderBy: { startDate: "asc" }, take, include: { game: { select: { name: true } } },
  }), []);
}

export function openGiveaways(take = 3) {
  return safe("openGiveaways", () => db.giveaway.findMany({
    where: { status: { in: ["ACTIVE", "UPCOMING"] } }, orderBy: { endDate: "asc" }, take, include: { game: { select: { name: true } } },
  }), []);
}

export function listCategories() {
  return safe("listCategories", () => db.category.findMany({ orderBy: { name: "asc" }, select: { name: true, slug: true } }), []);
}
