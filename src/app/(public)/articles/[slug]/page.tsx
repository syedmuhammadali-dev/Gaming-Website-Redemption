import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/server/db";
import { publishedArticleWhere } from "@/server/queries";
import { renderContent } from "@/lib/render-content";
import { AdInArticle } from "@/components/ads";
import { ArticleCard } from "@/components/article-card";
import { CommentNotice } from "@/components/comment-notice";
import { TrackView } from "@/components/track-view";
import { ShareButtons } from "@/components/share-buttons";
import { addComment } from "./actions";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

async function getArticle(slug: string) {
  if (!process.env.DATABASE_URL) return null;
  return db.article.findFirst({
    where: { slug, ...publishedArticleWhere() },
    include: { category: true, game: true, author: { select: { name: true } }, tags: { include: { tag: true } }, comments: { where: { status: "APPROVED" }, orderBy: { createdAt: "asc" }, take: 50, include: { user: { select: { name: true } } } } },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Article not found", robots: { index: false } };
  const title = article.seoTitle || article.title;
  const description = article.metaDescription || article.excerpt || undefined;
  const image = article.ogImageUrl || article.featuredImage || undefined;
  return {
    title,
    description,
    alternates: { canonical: article.canonicalUrl || `/articles/${article.slug}` },
    openGraph: { type: "article", title, description, url: `/articles/${article.slug}`, publishedTime: article.publishedAt?.toISOString(), modifiedTime: article.updatedAt.toISOString(), tags: article.tags.map((entry) => entry.tag.name), images: image ? [image] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images: image ? [image] : undefined },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  const related = await db.article.findMany({
    where: { ...publishedArticleWhere(), id: { not: article.id }, OR: [{ categoryId: article.categoryId ?? undefined }, { gameId: article.gameId ?? undefined }] },
    orderBy: { publishedAt: "desc" }, take: 3,
    select: { id: true, title: true, slug: true, excerpt: true, featuredImage: true, publishedAt: true, category: { select: { name: true, slug: true } }, game: { select: { name: true, slug: true } } },
  });
  const url = `${siteUrl}/articles/${article.slug}`;
  const image = article.ogImageUrl || article.featuredImage;
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "Article", headline: article.title, description: article.metaDescription || article.excerpt || undefined,
      datePublished: article.publishedAt?.toISOString(), dateModified: article.updatedAt.toISOString(), mainEntityOfPage: url, url,
      image: image ? [image] : undefined, articleSection: article.category?.name, keywords: article.tags.map((entry) => entry.tag.name).join(", ") || undefined,
      author: { "@type": "Person", name: article.author?.name || "Gaming Rewards Hub Editorial" },
      publisher: { "@type": "Organization", name: "Gaming Rewards Hub", url: siteUrl },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${siteUrl}/gaming-guides` },
        ...(article.category ? [{ "@type": "ListItem", position: 3, name: article.category.name, item: `${siteUrl}/gaming-guides?category=${article.category.slug}` }] : []),
        { "@type": "ListItem", position: article.category ? 4 : 3, name: article.title, item: url },
      ],
    },
  ];
  return (
    <main className="article-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span>/</span><Link href="/gaming-guides">Guides</Link><span>/</span>
        {article.category ? <><Link href={`/gaming-guides?category=${article.category.slug}`}>{article.category.name}</Link><span>/</span></> : null}
        <span aria-current="page">{article.title}</span>
      </nav>
      <article>
        <header className="article-header">
          <p className="eyebrow">{article.game?.name || article.category?.name || "Gaming"}</p>
          <h1 className="article-title">{article.title}</h1>
          {article.excerpt ? <p className="article-lede">{article.excerpt}</p> : null}
          <div className="article-meta">By {article.author?.name || "Gaming Rewards Hub Editorial"} · <time dateTime={article.publishedAt?.toISOString()}>{article.publishedAt?.toLocaleDateString("en-US", { dateStyle: "medium" })}</time>{article.updatedAt.getTime() - (article.publishedAt?.getTime() ?? 0) > 86_400_000 ? <> · Updated <time dateTime={article.updatedAt.toISOString()}>{article.updatedAt.toLocaleDateString("en-US", { dateStyle: "medium" })}</time></> : null}</div>
          <ShareButtons title={article.title} url={url} />
        </header>
        {article.featuredImage ? <Image className="article-hero-image" src={article.featuredImage} alt="" width={1200} height={630} sizes="(max-width: 900px) 100vw, 800px" priority unoptimized /> : null}
        <div className="article-content">{renderContent(article.content)}</div>
        <AdInArticle />
        {article.tags.length > 0 ? <ul className="tag-list" aria-label="Tags">{article.tags.map((entry) => <li key={entry.tag.id}><Link href={`/search?q=${encodeURIComponent(entry.tag.name)}`}>#{entry.tag.name}</Link></li>)}</ul> : null}
      </article>

      <section id="comments" className="comments" aria-labelledby="comments-heading">
        <h2 id="comments-heading">Comments</h2>
        <Suspense fallback={null}><CommentNotice /></Suspense>
        {article.comments.length === 0 ? <p className="table-note">No comments yet.</p> : article.comments.map((comment) => <div className="comment" key={comment.id}><strong>{comment.user.name || "Player"}</strong><small>{comment.createdAt.toLocaleDateString("en-US", { dateStyle: "medium" })}</small><p>{comment.body}</p></div>)}
        <form action={addComment} className="report-form">
          <input type="hidden" name="slug" value={article.slug} />
          <label>Add a comment (account required; reviewed before it appears)<textarea name="body" rows={3} minLength={3} maxLength={1000} required /></label>
          <button className="button button-quiet" type="submit">Post comment</button>
        </form>
      </section>

      {related.length > 0 ? <section aria-labelledby="related-heading"><h2 id="related-heading" className="related-heading">Related articles</h2><div className="card-grid">{related.map((item) => <ArticleCard key={item.id} article={item} />)}</div></section> : null}
      <TrackView event="article_view" path={`/articles/${article.slug}`} />
      {jsonLd.map((data, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />)}
    </main>
  );
}
