import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/server/db";

type Props = { params: Promise<{ slug: string }> };

async function getArticle(slug: string) {
  if (!process.env.DATABASE_URL) return null;
  return db.article.findFirst({ where: { slug, status: "PUBLISHED", publishedAt: { not: null } }, include: { category: true, game: true } });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Article not found" };
  return { title: article.seoTitle || article.title, description: article.metaDescription || article.excerpt || undefined, alternates: { canonical: article.canonicalUrl || `/articles/${article.slug}` }, openGraph: { type: "article", title: article.seoTitle || article.title, description: article.metaDescription || article.excerpt || undefined, publishedTime: article.publishedAt?.toISOString(), images: article.ogImageUrl ? [article.ogImageUrl] : undefined } };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const jsonLd = { "@context": "https://schema.org", "@type": "Article", headline: article.title, description: article.metaDescription || article.excerpt || undefined, datePublished: article.publishedAt?.toISOString(), dateModified: article.updatedAt.toISOString(), mainEntityOfPage: `${siteUrl}/articles/${article.slug}`, articleSection: article.category?.name, about: article.game?.name };
  return <main className="article-page"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span>{article.category ? <><Link href="/gaming-guides">{article.category.name}</Link><span>/</span></> : null}<span>{article.title}</span></nav><article><header className="article-header"><p className="eyebrow">{article.game?.name || article.category?.name || "Gaming"}</p><h1 className="article-title">{article.title}</h1>{article.excerpt ? <p className="article-lede">{article.excerpt}</p> : null}<div className="article-meta">Published {article.publishedAt?.toLocaleDateString("en-US", { dateStyle: "medium" })}</div></header><div className="article-content">{article.content.split(/\r?\n\r?\n/).map((paragraph, index) => <p key={`${article.id}-${index}`}>{paragraph}</p>)}</div></article><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} /></main>;
}
