import Link from "next/link";
import type { CommentStatus } from "@prisma/client";
import { db } from "@/server/db";
import { requirePagePermission } from "@/server/authz";
import { moderateComment } from "./actions";

export const metadata = { title: "Comments | Admin" };
type Props = { searchParams: Promise<{ status?: string; saved?: string }> };
const statuses: CommentStatus[] = ["PENDING", "APPROVED", "REJECTED", "HIDDEN"];

export default async function CommentsAdminPage({ searchParams }: Props) {
  await requirePagePermission("reports:moderate");
  const query = await searchParams;
  const status = statuses.find((s) => s === query.status) ?? "PENDING";
  const comments = await db.comment.findMany({ where: { status }, orderBy: { createdAt: "desc" }, take: 50, include: { user: { select: { email: true, name: true } }, article: { select: { title: true, slug: true } } } });
  return (
    <div>
      <header className="admin-topbar"><div><p className="eyebrow">Community</p><h1>Comments</h1></div></header>
      {query.saved ? <p className="success-note" role="status">Comment updated.</p> : null}
      <nav className="filter-tabs" aria-label="Comment status">{statuses.map((s) => <Link key={s} href={`/admin/comments?status=${s}`} className={s === status ? "active" : undefined}>{s}</Link>)}</nav>
      <section className="admin-table-panel">
        {comments.length === 0 ? <p className="table-empty">No {status.toLowerCase()} comments.</p> : (
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Comment</th><th>Article</th><th>Action</th></tr></thead><tbody>
            {comments.map((comment) => (
              <tr key={comment.id}>
                <td>{comment.body}<small>{comment.user.name || comment.user.email} · {comment.createdAt.toLocaleString()}</small></td>
                <td><Link href={`/articles/${comment.article.slug}`}>{comment.article.title}</Link></td>
                <td>
                  <form action={moderateComment} className="inline-form">
                    <input type="hidden" name="id" value={comment.id} />
                    {(["APPROVED", "REJECTED", "HIDDEN"] as const).filter((s) => s !== comment.status).map((s) => <button key={s} className="button button-quiet" name="status" value={s} type="submit">{s === "APPROVED" ? "Approve" : s === "REJECTED" ? "Reject" : "Hide"}</button>)}
                  </form>
                </td>
              </tr>
            ))}
          </tbody></table></div>
        )}
      </section>
    </div>
  );
}
