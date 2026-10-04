import Link from "next/link";
import type { ContentStatus, Prisma } from "@prisma/client";
import { db } from "@/server/db";
import { can } from "@/lib/permissions";
import { requirePagePermission } from "@/server/authz";
import { ConfirmButton } from "@/components/confirm-button";
import { deleteArticle, setArticleStatus } from "./actions";

export const metadata = { title: "Articles | Admin" };
type Props = { searchParams: Promise<{ q?: string; status?: string; page?: string; updated?: string; deleted?: string }> };
const pageSize = 20;
const statuses: ContentStatus[] = ["DRAFT", "PUBLISHED", "ARCHIVED"];

export default async function ArticlesAdminPage({ searchParams }: Props) {
  const actor = await requirePagePermission("content:write");
  const query = await searchParams;
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const q = (query.q ?? "").trim().slice(0, 80);
  const status = statuses.find((s) => s === query.status);
  const where: Prisma.ArticleWhereInput = { ...(status ? { status } : {}), ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { slug: { contains: q, mode: "insensitive" } }] } : {}) };
  const [articles, total] = await Promise.all([
    db.article.findMany({ where, orderBy: { updatedAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize, include: { category: true, author: { select: { name: true, email: true } } } }),
    db.article.count({ where }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const now = new Date();
  const link = (nextPage: number) => `/admin/articles?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), page: String(nextPage) })}`;
  return (
    <div>
      <header className="admin-topbar"><div><p className="eyebrow">Content operations</p><h1>Articles</h1></div><Link className="button button-primary" href="/admin/articles/new">New article <span>＋</span></Link></header>
      {query.updated ? <p className="success-note" role="status">Article updated.</p> : null}
      {query.deleted ? <p className="success-note" role="status">Article deleted.</p> : null}
      <form className="search-form admin-search" role="search">
        <input name="q" defaultValue={q} placeholder="Search title or slug" aria-label="Search articles" />
        <select name="status" defaultValue={status ?? ""} aria-label="Filter by status"><option value="">All statuses</option>{statuses.map((s) => <option key={s}>{s}</option>)}</select>
        <button className="button button-quiet" type="submit">Filter</button>
      </form>
      <section className="admin-table-panel">
        {articles.length === 0 ? <p className="table-empty">{q || status ? "No articles match these filters." : "No articles yet. Create the first draft."}</p> : (
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Title</th><th>Status</th><th>Category</th><th>Updated</th><th>Actions</th></tr></thead><tbody>
            {articles.map((article) => {
              const scheduled = article.status === "PUBLISHED" && article.publishedAt !== null && article.publishedAt > now;
              return (
                <tr key={article.id}>
                  <td><Link href={`/admin/articles/${article.id}`}>{article.title}</Link>{article.featured ? <span className="status-pill status-published"> ★ featured</span> : null}<small>/{article.slug} · {article.author?.name || article.author?.email || "No author"}</small></td>
                  <td><span className={`status-pill status-${article.status.toLowerCase()}`}>{scheduled ? "SCHEDULED" : article.status}</span>{scheduled ? <small>{article.publishedAt?.toLocaleString()}</small> : null}</td>
                  <td>{article.category?.name ?? "—"}</td>
                  <td>{article.updatedAt.toLocaleDateString()}</td>
                  <td>
                    <div className="row-actions">
                      <form action={setArticleStatus}><input type="hidden" name="id" value={article.id} /><button className="button button-quiet" name="status" value={article.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"} type="submit">{article.status === "PUBLISHED" ? "Unpublish" : "Publish"}</button></form>
                      {can(actor.role, "content:delete") ? <form action={deleteArticle}><input type="hidden" name="id" value={article.id} /><ConfirmButton label="Delete" title="Delete article?" message={`"${article.title}" will be permanently deleted. This cannot be undone.`} /></form> : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody></table></div>
        )}
        <nav className="pagination" aria-label="Pagination">
          {page > 1 ? <Link href={link(page - 1)}>← Previous</Link> : <span />}
          <small>Page {page} of {totalPages} · {total} article(s)</small>
          {page < totalPages ? <Link href={link(page + 1)}>Next →</Link> : <span />}
        </nav>
      </section>
    </div>
  );
}
