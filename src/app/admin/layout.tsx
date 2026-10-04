import { requireStaff } from "@/server/authz";
import { can } from "@/lib/permissions";
import { adminNav } from "@/lib/admin-nav";
import { AdminNav } from "@/components/admin-nav";
import { logout } from "@/app/login/actions";

export const metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireStaff();
  const items = adminNav.filter((item) => can(actor.role, item.permission));
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <span className="brand-mark"><span>GR</span> Admin</span>
        <AdminNav items={items} />
        <small>{actor.role.replace("_", " ")}</small>
        <form action={logout}><button className="button button-quiet" type="submit">Sign out</button></form>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
