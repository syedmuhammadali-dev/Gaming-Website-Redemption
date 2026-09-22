import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.role) redirect("/login");
  return <div className="admin-shell"><aside className="admin-sidebar"><span className="brand-mark"><span>GR</span> Admin</span><nav><Link className="active" href="/admin">Overview</Link><Link href="/admin/articles">Articles</Link><Link href="/admin/redeem-codes">Redeem Codes</Link><Link href="/admin/events">Events</Link><Link href="/admin/giveaways">Giveaways</Link><Link href="/admin/users">Users</Link><Link href="/admin/notifications">Notifications</Link><Link href="/admin/audit-logs">Audit Logs</Link><Link href="/admin/settings">Settings</Link></nav><small>{session.user.role.replace("_", " ")}</small></aside><main className="admin-main">{children}</main></div>;
}
