import { requirePagePermission } from "@/server/authz";
import { AdminSection } from "@/components/admin-section";
import { db } from "@/server/db";
import { createArticle } from "./actions";

export const metadata = { title: "Articles | Admin" };

export default async function ArticlesAdminPage() { await requirePagePermission("content:write");
  const [articles, categories, games] = process.env.DATABASE_URL ? await Promise.all([
    db.article.findMany({ orderBy: { updatedAt: "desc" }, take: 20, include: { category: true, game: true } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.game.findMany({ orderBy: { name: "asc" } }),
  ]) : [[], [], []];
  return <div><AdminSection eyebrow="Content operations" title="Articles" action="New article" description="Create a draft or publish source-backed editorial content. Every write is validated server-side and recorded in the audit log." /><section className="admin-form-panel"><p className="eyebrow">Create article</p><form action={createArticle} className="admin-form"><label>Title<input name="title" required minLength={3} maxLength={160} placeholder="Article title" /></label><label>Slug<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="article-slug" /></label><div className="admin-form-row"><label>Category<select name="categoryId" defaultValue=""><option value="">Uncategorized</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label>Game<select name="gameId" defaultValue=""><option value="">All games</option>{games.map((game) => <option key={game.id} value={game.id}>{game.name}</option>)}</select></label></div><label>Excerpt<textarea name="excerpt" rows={2} maxLength={400} placeholder="Short summary for cards and metadata" /></label><label>Content<textarea name="content" rows={8} required minLength={20} placeholder="Write the source-backed article content here..." /></label><div className="admin-form-actions"><select name="status" defaultValue="DRAFT" aria-label="Publication status"><option value="DRAFT">Save as draft</option><option value="PUBLISHED">Publish now</option></select><button className="button button-primary" type="submit">Save article <span>↗</span></button></div></form></section><section className="admin-table-panel"><p className="eyebrow">Recent records</p>{articles.length === 0 ? <p className="table-empty">No articles yet. Create the first draft above.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Title</th><th>Status</th><th>Category</th><th>Updated</th></tr></thead><tbody>{articles.map((article) => <tr key={article.id}><td>{article.title}<small>/{article.slug}</small></td><td><span className={`status-pill status-${article.status.toLowerCase()}`}>{article.status}</span></td><td>{article.category?.name ?? "—"}</td><td>{article.updatedAt.toLocaleDateString()}</td></tr>)}</tbody></table></div>}</section></div>;
}
