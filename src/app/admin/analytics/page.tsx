import { db } from "@/server/db";
import { requirePagePermission } from "@/server/authz";

export const metadata = { title: "Analytics | Admin" };
type Props = { searchParams: Promise<{ days?: string }> };

export default async function AnalyticsPage({ searchParams }: Props) {
  await requirePagePermission("analytics:view");
  const requested = Number.parseInt((await searchParams).days ?? "14", 10);
  const days = [7, 14, 30].includes(requested) ? requested : 14;
  const now = new Date();
  const since = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  const [totals, topPages, perDay] = await Promise.all([
    db.analyticsEvent.groupBy({ by: ["event"], where: { createdAt: { gte: since } }, _count: { event: true }, orderBy: { _count: { event: "desc" } } }),
    db.analyticsEvent.groupBy({ by: ["path"], where: { createdAt: { gte: since }, event: { in: ["page_view", "article_view"] } }, _count: { path: true }, orderBy: { _count: { path: "desc" } }, take: 10 }),
    db.$queryRaw<{ day: Date; count: bigint }[]>`SELECT date_trunc('day', "createdAt") AS day, COUNT(*) AS count FROM "AnalyticsEvent" WHERE "createdAt" >= ${since} AND event IN ('page_view', 'article_view') GROUP BY 1 ORDER BY 1`,
  ]);
  const series = perDay.map((row) => ({ day: row.day, count: Number(row.count) }));
  const max = Math.max(1, ...series.map((point) => point.count));
  return (
    <div>
      <header className="admin-topbar"><div><p className="eyebrow">Privacy-friendly insights</p><h1>Analytics</h1></div></header>
      <p className="table-note">Only visitors who accepted optional analytics are counted, so numbers are a lower bound. No IP addresses or account details are stored with events. Pair with Search Console and AdSense reports for the full picture.</p>
      <nav className="filter-tabs" aria-label="Range">{[7, 14, 30].map((value) => <a key={value} href={`/admin/analytics?days=${value}`} className={value === days ? "active" : undefined}>Last {value} days</a>)}</nav>
      <section className="admin-panel">
        <p className="eyebrow">Page views per day</p>
        {series.length === 0 ? <p className="table-empty">No data in this period.</p> : (
          <div className="bar-chart" role="img" aria-label={`Page views per day, peak ${max}`}>
            {series.map((point) => <div key={point.day.toISOString()} className="bar-col" title={`${point.day.toLocaleDateString("en-US", { dateStyle: "medium" })}: ${point.count}`}><span className="bar" style={{ height: `${Math.max(4, (point.count / max) * 100)}%` }} /><small>{point.day.getUTCDate()}</small></div>)}
          </div>
        )}
      </section>
      <div className="dashboard-grid">
        <section className="admin-table-panel"><p className="eyebrow">Events</p>
          {totals.length === 0 ? <p className="table-empty">No events yet.</p> : <table className="admin-table"><tbody>{totals.map((row) => <tr key={row.event}><td>{row.event}</td><td>{row._count.event.toLocaleString("en-US")}</td></tr>)}</tbody></table>}
        </section>
        <section className="admin-table-panel"><p className="eyebrow">Top pages</p>
          {topPages.length === 0 ? <p className="table-empty">No page data yet.</p> : <table className="admin-table"><tbody>{topPages.map((row) => <tr key={row.path ?? "unknown"}><td>{row.path ?? "(unknown)"}</td><td>{row._count.path.toLocaleString("en-US")}</td></tr>)}</tbody></table>}
        </section>
      </div>
    </div>
  );
}
