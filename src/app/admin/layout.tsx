import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.role) redirect("/login");
  return <div className="admin-shell"><aside className="admin-sidebar"><span className="brand-mark"><span>GR</span> Admin</span><nav><a className="active" href="/admin">Overview</a><a href="/admin/articles">Articles</a><a href="/admin/redeem-codes">Redeem Codes</a><a href="/admin/events">Events</a><a href="/admin/giveaways">Giveaways</a><a href="/admin/settings">Settings</a></nav><small>{session.user.role.replace("_", " ")}</small></aside><main className="admin-main">{children}</main></div>;
}
