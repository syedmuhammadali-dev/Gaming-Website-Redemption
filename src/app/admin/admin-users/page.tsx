import { db } from "@/server/db";
import { requirePagePermission } from "@/server/authz";
import { setStaffRole } from "./actions";

export const metadata = { title: "Admin users | Admin" };
type Props = { searchParams: Promise<{ saved?: string; error?: string }> };
const roles = ["MODERATOR", "EDITOR", "ADMIN", "SUPER_ADMIN"] as const;
const errors: Record<string, string> = {
  invalid: "Please enter a valid email and role.",
  "not-found": "No registered account uses that email. Ask the person to create an account first.",
  self: "You cannot change your own role.",
  "last-super": "There must always be at least one active super admin.",
};
const roleHelp: Record<string, string> = {
  SUPER_ADMIN: "Everything, including staff management and permanent deletions.",
  ADMIN: "Most management functions: content, codes, events, giveaways, users, settings.",
  EDITOR: "Articles, redeem codes, events, categories and games.",
  MODERATOR: "Comments, reports and user moderation.",
};

export default async function AdminUsersPage({ searchParams }: Props) {
  await requirePagePermission("admins:manage");
  const query = await searchParams;
  const staff = await db.user.findMany({ where: { role: { not: "USER" } }, orderBy: [{ role: "asc" }, { email: "asc" }], select: { id: true, email: true, name: true, role: true, suspendedAt: true } });
  return (
    <div>
      <header className="admin-topbar"><div><p className="eyebrow">Access control</p><h1>Admin users</h1></div></header>
      {query.saved ? <p className="success-note" role="status">Role updated.</p> : null}
      {query.error ? <p className="form-error" role="alert">{errors[query.error] ?? errors.invalid}</p> : null}
      <section className="admin-form-panel">
        <p className="eyebrow">Grant or change a role</p>
        <form action={setStaffRole} className="admin-form">
          <div className="admin-form-row">
            <label>Account email<input name="email" type="email" required placeholder="person@example.com" /></label>
            <label>Role<select name="role" defaultValue="EDITOR">{roles.map((role) => <option key={role}>{role}</option>)}<option value="USER">USER (revoke staff access)</option></select></label>
          </div>
          <ul className="role-help">{Object.entries(roleHelp).map(([role, help]) => <li key={role}><strong>{role.replace("_", " ")}</strong>: {help}</li>)}</ul>
          <div className="admin-form-actions"><button className="button button-primary" type="submit">Save role</button></div>
        </form>
      </section>
      <section className="admin-table-panel">
        <p className="eyebrow">Current staff</p>
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Person</th><th>Role</th><th>Status</th></tr></thead><tbody>
          {staff.map((person) => <tr key={person.id}><td>{person.name || "Unnamed"}<small>{person.email}</small></td><td><span className="status-pill status-published">{person.role}</span></td><td>{person.suspendedAt ? "Suspended" : "Active"}</td></tr>)}
        </tbody></table></div>
      </section>
    </div>
  );
}
