import Link from "next/link";
import type { ReportStatus } from "@prisma/client";
import { db } from "@/server/db";
import { requirePagePermission } from "@/server/authz";
import { resolveReport } from "./actions";

export const metadata = { title: "Reports | Admin" };
type Props = { searchParams: Promise<{ status?: string; saved?: string }> };
const statuses: ReportStatus[] = ["OPEN", "RESOLVED", "DISMISSED"];

function targetHref(type: string, id: string) {
  if (type === "REDEEM_CODE") return `/admin/redeem-codes/${id}`;
  return null;
}

export default async function ReportsAdminPage({ searchParams }: Props) {
  await requirePagePermission("reports:moderate");
  const query = await searchParams;
  const status = statuses.find((s) => s === query.status) ?? "OPEN";
  const reports = await db.report.findMany({ where: { status }, orderBy: { createdAt: "desc" }, take: 50, include: { reporter: { select: { email: true } } } });
  return (
    <div>
      <header className="admin-topbar"><div><p className="eyebrow">Community</p><h1>Reports</h1></div></header>
      {query.saved ? <p className="success-note" role="status">Report updated.</p> : null}
      <nav className="filter-tabs" aria-label="Report status">{statuses.map((s) => <Link key={s} href={`/admin/reports?status=${s}`} className={s === status ? "active" : undefined}>{s}</Link>)}</nav>
      <section className="admin-table-panel">
        {reports.length === 0 ? <p className="table-empty">No {status.toLowerCase()} reports.</p> : (
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Report</th><th>Target</th><th>Action</th></tr></thead><tbody>
            {reports.map((report) => {
              const href = targetHref(report.targetType, report.targetId);
              return (
                <tr key={report.id}>
                  <td>{report.reason}{report.details ? <small>{report.details}</small> : null}<small>{report.reporter?.email ?? "Anonymous"} · {report.createdAt.toLocaleString()}</small></td>
                  <td>{href ? <Link href={href}>{report.targetType}</Link> : report.targetType}<small>{report.targetId}</small></td>
                  <td>
                    <form action={resolveReport} className="inline-form">
                      <input type="hidden" name="id" value={report.id} />
                      {status === "OPEN" ? <><button className="button button-quiet" name="status" value="RESOLVED" type="submit">Resolve</button><button className="button button-quiet" name="status" value="DISMISSED" type="submit">Dismiss</button></> : <button className="button button-quiet" name="status" value="OPEN" type="submit">Reopen</button>}
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody></table></div>
        )}
      </section>
    </div>
  );
}
