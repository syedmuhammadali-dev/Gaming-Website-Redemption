import Image from "next/image";
import Link from "next/link";
import type { ArticleCard as ArticleCardData } from "@/server/queries";

export function ArticleCard({ article, priority = false }: { article: ArticleCardData; priority?: boolean }) {
  const label = article.game?.name ?? article.category?.name ?? "Gaming";
  return (
    <Link href={`/articles/${article.slug}`} className="content-card article-card">
      {article.featuredImage ? <Image className="card-image" src={article.featuredImage} alt="" width={640} height={360} sizes="(max-width: 700px) 100vw, 33vw" priority={priority} unoptimized /> : null}
      <span className="card-eyebrow">{label}</span>
      <h3>{article.title}</h3>
      {article.excerpt ? <p>{article.excerpt}</p> : null}
      <span className="card-arrow">Read more ↗</span>
    </Link>
  );
}
