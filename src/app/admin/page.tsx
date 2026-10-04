import Link from "next/link";
import { db } from "@/server/db";
import { requirePagePermission } from "@/server/authz";

export const metadata = { title: "Admin dashboard" };

export default async function AdminPage() {
  const actor = await requirePagePermission("dashboard:view");
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const [users, articles, publishedArticles, codes, activeCodes, expiredCodes, spins, points, activeGiveaways, entries, views7d, copies7d, openReports, pendingComments] = await Promise.all([
    db.user.count(),
    db.article.count(),
    db.article.count({ where: { status: "PUBLISHED" } }),
    db.redeemCode.count(),
    db.redeemCode.count({ where: { status: "ACTIVE", OR: [{ expiryDate: null }, { expiryDate: { gt: now } }] } }),
    db.redeemCode.count({ where: { OR: [{ status: "EXPIRED" }, { expiryDate: { lte: now } }] } }),
    db.spin.count(),
    db.pointTransaction.aggregate({ where: { amount: { gt: 0 } }, _sum: { amount: true } }),
    db.giveaway.count({ where: { status: "ACTIVE" } }),
    db.giveawayEntry.count(),
    db.analyticsEvent.count({ where: { event: { in: ["page_view", "article_view"] }, createdAt: { gte: weekAgo } } }),
    db.analyticsEvent.count({ where: { event: "code_copy", createdAt: { gte: weekAgo } } }),
    db.report.count({ where: { status: "OPEN" } }),
    db.comment.count({ where: { status: "PENDING" } }),
  ]);
  const cards: [string, number | string, string?][] = [
    ["Total users", users],
    ["Total articles", articles],
    ["Published articles", publishedArticles],
    ["Redeem codes", codes],
    ["Active codes", activeCodes],
    ["Expired codes", expiredCodes],
    ["Total spins", spins],
    ["Points issued", points._sum.amount ?? 0],
    ["Active giveaways", activeGiveaways],
    ["Giveaway entries", entries],
    ["Page views (7d)", views7d, "Only counted for visitors who accepted optional analytics."],
    ["Code copies (7d)", copies7d],
  ];
  return (
    <div>
      <header className="admin-topbar"><div><p className="eyebrow">Operations</p><h1>Dashboard</h1></div><span className="admin-user">{actor.email}</span></header>
      {openReports + pendingComments > 0 ? (
        <section className="admin-panel"><p className="eyebrow">Needs attention</p><p><Link href="/admin/reports">{openReports} open report(s)</Link> · <Link href="/admin/comments">{pendingComments} comment(s) awaiting review</Link></p></section>
      ) : null}
      <section className="stats-grid">
        {cards.map(([label, value, hint]) => <div key={label} title={hint}><span>{label}</span><strong>{typeof value === "number" ? value.toLocaleString("en-US") : value}</strong></div>)}
      </section>
    </div>
  );
}
