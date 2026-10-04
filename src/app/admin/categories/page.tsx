import { db } from "@/server/db";
import { requirePagePermission } from "@/server/authz";
import { ConfirmButton } from "@/components/confirm-button";
import { saveCategory, deleteCategory } from "./actions";

export const metadata = { title: "Categories | Admin" };
type Props = { searchParams: Promise<{ saved?: string; deleted?: string; error?: string }> };

export default async function CategoriesPage({ searchParams }: Props) {
  await requirePagePermission("taxonomy:manage");
  const query = await searchParams;
  const categories = await db.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { articles: true } } } });
  return (
    <div>
      <header className="admin-topbar"><div><p className="eyebrow">Content structure</p><h1>Categories</h1></div></header>
      {query.saved ? <p className="success-note" role="status">Category saved.</p> : null}
      {query.deleted ? <p className="success-note" role="status">Category deleted.</p> : null}
      {query.error ? <p className="form-error" role="alert">{query.error === "duplicate" ? "A category with that name already exists." : "Please enter a valid name."}</p> : null}
      <section className="admin-form-panel">
        <p className="eyebrow">Add category</p>
        <form action={saveCategory} className="admin-form"><div className="admin-form-row"><label>Name<input name="name" required minLength={2} maxLength={60} /></label></div><div className="admin-form-actions"><button className="button button-primary" type="submit">Add category</button></div></form>
      </section>
      <section className="admin-table-panel">
        <p className="eyebrow">All categories</p>
        {categories.length === 0 ? <p className="table-empty">No categories yet.</p> : (
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Category</th><th>Articles</th></tr></thead><tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td>
                  <form action={saveCategory} className="inline-form">
                    <input type="hidden" name="id" value={category.id} />
                    <input name="name" defaultValue={category.name} required minLength={2} maxLength={60} aria-label="Category name" />
                    <small>/{category.slug}</small>
                    <button className="button button-quiet" type="submit">Rename</button>
                  </form>
                </td>
                <td>
                  {category._count.articles}
                  <form action={deleteCategory} className="inline-form"><input type="hidden" name="id" value={category.id} /><ConfirmButton label="Delete" title="Delete category?" message={`Articles in "${category.name}" will become uncategorized. This cannot be undone.`} /></form>
                </td>
              </tr>
            ))}
          </tbody></table></div>
        )}
      </section>
    </div>
  );
}
