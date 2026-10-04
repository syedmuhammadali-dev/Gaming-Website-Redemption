import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/server/db";
import { requirePagePermission } from "@/server/authz";
import { can } from "@/lib/permissions";
import { ConfirmButton } from "@/components/confirm-button";
import { setUserSuspension } from "./actions";

export const metadata = { title: "Users | Admin" };
type Props = { searchParams: Promise<{ q?: string; page?: string; saved?: string }> };
const pageSize = 25;

export default async function UsersAdminPage({ searchParams }: Props) {
  const actor = await requirePagePermission("users:view");
  const query = await searchParams;
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const q = (query.q ?? "").trim().slice(0, 80);
  const where: Prisma.UserWhereInput = q ? { OR: [{ email: { contains: q, mode: "insensitive" } }, { name: { contains: q, mode: "insensitive" } }] } : {};
  const [users, total] = await Promise.all([
    db.user.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize, select: { id: true, email: true, name: true, role: true, pointsBalance: true, createdAt: true, suspendedAt: true } }),
    db.user.count({ where }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const link = (nextPage: number) => `/admin/users?${new URLSearchParams({ ...(q ? { q } : {}), page: String(nextPage) })}`;
  return (
    <div>
      <header className="admin-topbar"><div><p className="eyebrow">Account oversight</p><h1>Users</h1></div></header>
      {query.saved ? <p className="success-note" role="status">User updated.</p> : null}
      <form className="search-form admin-search" role="search"><input name="q" defaultValue={q} placeholder="Search name or email" aria-label="Search users" /><button className="button button-quiet" type="submit">Search</button></form>
      <section className="admin-table-panel">
        {users.length === 0 ? <p className="table-empty">{q ? "No users match your search." : "No users registered yet."}</p> : (
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>User</th><th>Role</th><th>Points</th><th>Joined</th><th>Status</th><th>Moderation</th></tr></thead><tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name || "Unnamed"}<small>{user.email}</small></td>
                <td><span className="status-pill status-published">{user.role}</span></td>
                <td>{user.pointsBalance}</td>
                <td>{user.createdAt.toLocaleDateString()}</td>
                <td>{user.suspendedAt ? <span className="status-pill status-archived">Suspended</span> : "Active"}</td>
                <td>
                  {can(actor.role, "users:moderate") && user.id !== actor.id ? (
                    <form action={setUserSuspension} className="inline-form">
                      <input type="hidden" name="userId" value={user.id} />
                      <input type="hidden" name="suspend" value={user.suspendedAt ? "0" : "1"} />
                      {user.suspendedAt ? <button className="button button-quiet" type="submit">Restore</button> : <ConfirmButton label="Suspend" title="Suspend this account?" message={`${user.email} will be signed out and unable to sign in, spin or enter giveaways until restored.`} confirmLabel="Suspend" />}
                    </form>
                  ) : "—"}
                </td>
              </tr>
            ))}
          </tbody></table></div>
        )}
        <nav className="pagination" aria-label="Pagination">
          {page > 1 ? <Link href={link(page - 1)}>← Previous</Link> : <span />}
          <small>Page {page} of {totalPages} · {total} user(s)</small>
          {page < totalPages ? <Link href={link(page + 1)}>Next →</Link> : <span />}
        </nav>
      </section>
    </div>
  );
}
