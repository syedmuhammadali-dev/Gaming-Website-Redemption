import { requirePagePermission } from "@/server/authz";
import { db } from "@/server/db";

export const metadata = { title: "Audit logs | Admin" };

export default async function AuditLogsPage() { await requirePagePermission("audit:view"); const logs = process.env.DATABASE_URL ? await db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { user: { select: { email: true } } } }) : []; return <div><header className="admin-topbar"><div><p className="eyebrow">Security trail</p><h1>Audit logs</h1></div></header><section className="admin-table-panel"><p className="eyebrow">Sensitive actions</p>{logs.length === 0 ? <p className="table-empty">No audit activity yet.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Action</th><th>Target</th><th>Actor</th><th>Time</th></tr></thead><tbody>{logs.map((log) => <tr key={log.id}><td><span className="status-pill status-published">{log.action}</span></td><td>{log.target}</td><td>{log.user?.email ?? "System"}</td><td>{log.createdAt.toLocaleString()}</td></tr>)}</tbody></table></div>}</section></div>; }
