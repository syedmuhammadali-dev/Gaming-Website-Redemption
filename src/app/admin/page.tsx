import { auth } from "@/auth";
import { db } from "@/server/db";

export const metadata = { title: "Admin dashboard" };

export default async function AdminPage() { const session = await auth(); const [articles, codes, giveaways] = process.env.DATABASE_URL ? await Promise.all([db.article.count(), db.redeemCode.count(), db.giveaway.count()]) : [0, 0, 0]; return <div><header className="admin-topbar"><div><p className="eyebrow">Operations</p><h1>Dashboard</h1></div><span className="admin-user">{session?.user?.email}</span></header><section className="stats-grid"><div><span>Articles</span><strong>{articles}</strong></div><div><span>Redeem codes</span><strong>{codes}</strong></div><div><span>Giveaways</span><strong>{giveaways}</strong></div><div><span>Signed in as</span><strong>{session?.user?.role?.replace("_", " ")}</strong></div></section><section className="admin-panel"><p className="eyebrow">Phase 3 foundation</p><h2>Content operations are ready for database-backed workflows.</h2><p>Publishing, moderation, audit logs, and role-specific actions will be added on top of this protected shell. Counts above are read server-side from Prisma.</p></section></div>; }
