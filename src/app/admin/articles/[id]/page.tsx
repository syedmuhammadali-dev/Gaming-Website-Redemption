import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/server/db";
import { requirePagePermission } from "@/server/authz";
import { ArticleForm } from "@/components/article-form";
import { updateArticle } from "../actions";

export const metadata = { title: "Edit article | Admin" };
type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export default async function EditArticlePage({ params, searchParams }: Props) {
  await requirePagePermission("content:write");
  const { id } = await params;
  const query = await searchParams;
  const [article, categories, games] = await Promise.all([
    db.article.findUnique({ where: { id }, include: { tags: { include: { tag: { select: { name: true } } } } } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.game.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!article) notFound();
  return (
    <div>
      <header className="admin-topbar">
        <div><p className="eyebrow"><Link href="/admin/articles">Articles</Link> / Edit</p><h1>{article.title}</h1></div>
        {article.status === "PUBLISHED" ? <Link className="button button-quiet" href={`/articles/${article.slug}`} target="_blank">View live ↗</Link> : null}
      </header>
      {query.saved ? <p className="success-note" role="status">Article saved.</p> : null}
      {query.error ? <p className="form-error" role="alert">{query.error}</p> : null}
      <section className="admin-form-panel"><ArticleForm action={updateArticle} categories={categories} games={games} article={article} submitLabel="Save changes" /></section>
    </div>
  );
}
