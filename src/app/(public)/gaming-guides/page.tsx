import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/article-card";
import { listArticles, listCategories } from "@/server/queries";

export const metadata: Metadata = {
  title: "Gaming Guides",
  description: "Practical gaming guides, news and updates for Free Fire and PUBG Mobile players.",
  alternates: { canonical: "/gaming-guides" },
};

type Props = { searchParams: Promise<{ category?: string; page?: string }> };
const pageSize = 12;

export default async function GuidesPage({ searchParams }: Props) {
  const query = await searchParams;
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const categorySlug = /^[a-z0-9-]{1,60}$/.test(query.category ?? "") ? query.category : undefined;
  const [{ items, total }, categories] = await Promise.all([listArticles({ categorySlug, skip: (page - 1) * pageSize, take: pageSize }), listCategories()]);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const href = (nextPage: number) => `/gaming-guides?${new URLSearchParams({ ...(categorySlug ? { category: categorySlug } : {}), page: String(nextPage) })}`;
  return (
    <main className="section-page">
      <p className="eyebrow">Play smarter</p>
      <h1 className="page-title">Guides for the<br /><em>next match.</em></h1>
      <p className="page-intro">Useful explainers for settings, events, updates, and game systems — written for players who want clarity, not clickbait.</p>
      <nav className="filter-tabs" aria-label="Filter by category">
        <Link href="/gaming-guides" className={!categorySlug ? "active" : undefined}>All</Link>
        {categories.map((category) => <Link key={category.slug} href={`/gaming-guides?category=${category.slug}`} className={categorySlug === category.slug ? "active" : undefined}>{category.name}</Link>)}
      </nav>
      {items.length === 0 ? (
        <div className="empty-state"><span className="empty-icon">◎</span><h2>No articles published yet</h2><p>New guides and updates will appear here as soon as they are published.</p></div>
      ) : (
        <div className="card-grid">{items.map((article, index) => <ArticleCard key={article.id} article={article} priority={index === 0} />)}</div>
      )}
      <nav className="pagination" aria-label="Pagination">
        {page > 1 ? <Link href={href(page - 1)} rel="prev">← Previous</Link> : <span />}
        <small>Page {page} of {totalPages}</small>
        {page < totalPages ? <Link href={href(page + 1)} rel="next">Next →</Link> : <span />}
      </nav>
    </main>
  );
}
