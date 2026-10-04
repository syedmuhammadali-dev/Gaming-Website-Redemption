import Link from "next/link";
import { db } from "@/server/db";
import { requirePagePermission } from "@/server/authz";
import { ArticleForm } from "@/components/article-form";
import { createArticle } from "../actions";

export const metadata = { title: "New article | Admin" };
type Props = { searchParams: Promise<{ error?: string }> };

export default async function NewArticlePage({ searchParams }: Props) {
  await requirePagePermission("content:write");
  const { error } = await searchParams;
  const [categories, games] = await Promise.all([db.category.findMany({ orderBy: { name: "asc" } }), db.game.findMany({ orderBy: { name: "asc" } })]);
  return (
    <div>
      <header className="admin-topbar"><div><p className="eyebrow"><Link href="/admin/articles">Articles</Link> / New</p><h1>New article</h1></div></header>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <section className="admin-form-panel"><ArticleForm action={createArticle} categories={categories} games={games} submitLabel="Create article" /></section>
    </div>
  );
}
