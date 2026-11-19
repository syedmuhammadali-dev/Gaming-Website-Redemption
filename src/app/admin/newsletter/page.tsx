import { requirePagePermission } from "@/server/authz";
import { db } from "@/server/db";

export const metadata = { title: "Newsletter | Admin" };

export default async function NewsletterAdminPage() {
  await requirePagePermission("newsletter:manage");
  const [subscribers, activeCount] = process.env.DATABASE_URL
    ? await Promise.all([
        db.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
        db.newsletterSubscriber.count({ where: { unsubscribedAt: null } }),
      ])
    : [[], 0];
  return <div><header className="admin-topbar"><div><p className="eyebrow">Audience retention</p><h1>Newsletter</h1></div><a className="button button-primary" href="/admin/newsletter/export">Export active CSV <span>↗</span></a></header><section className="stats-grid"><div><span>Active subscribers</span><strong>{activeCount}</strong></div><div><span>Delivery status</span><strong>Ready</strong></div></section><section className="admin-table-panel"><p className="eyebrow">Recent subscribers</p>{subscribers.length === 0 ? <p className="table-empty">No subscribers yet.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Email</th><th>Source</th><th>Consent</th><th>Status</th></tr></thead><tbody>{subscribers.map((subscriber) => <tr key={subscriber.id}><td>{subscriber.email}</td><td>{subscriber.source || "Unknown"}</td><td>{subscriber.consentAt.toLocaleDateString()}</td><td>{subscriber.unsubscribedAt ? "Unsubscribed" : "Active"}</td></tr>)}</tbody></table></div>}</section></div>;
}
