import Link from "next/link";
import { db } from "@/server/db";
import { requirePagePermission } from "@/server/authz";
import { adjustPoints } from "./actions";

export const metadata = { title: "Rewards | Admin" };
type Props = { searchParams: Promise<{ page?: string; saved?: string; error?: string }> };
const pageSize = 30;
const errors: Record<string, string> = { invalid: "Please check the email, amount and reason.", "not-found": "No account uses that email.", negative: "That adjustment would make the balance negative." };

export default async function RewardsAdminPage({ searchParams }: Props) {
  await requirePagePermission("rewards:manage");
  const query = await searchParams;
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const [transactions, total, issued] = await Promise.all([
    db.pointTransaction.findMany({ orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize, include: { user: { select: { email: true } } } }),
    db.pointTransaction.count(),
    db.pointTransaction.aggregate({ _sum: { amount: true } }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div>
      <header className="admin-topbar"><div><p className="eyebrow">Virtual points ledger</p><h1>Rewards</h1></div></header>
      {query.saved ? <p className="success-note" role="status">Adjustment recorded.</p> : null}
      {query.error ? <p className="form-error" role="alert">{errors[query.error] ?? errors.invalid}</p> : null}
      <section className="stats-grid"><div><span>Net points in circulation</span><strong>{(issued._sum.amount ?? 0).toLocaleString("en-US")}</strong></div><div><span>Ledger entries</span><strong>{total.toLocaleString("en-US")}</strong></div></section>
      <section className="admin-form-panel">
        <p className="eyebrow">Manual adjustment</p>
        <p className="table-note">For corrections only. Points are virtual and have no cash value. Every adjustment is written to the ledger and the audit log.</p>
        <form action={adjustPoints} className="admin-form">
          <div className="admin-form-row">
            <label>Account email<input name="email" type="email" required /></label>
            <label>Amount (negative to deduct)<input name="amount" type="number" required step={1} /></label>
          </div>
          <label>Reason<input name="reason" required minLength={5} maxLength={200} /></label>
          <div className="admin-form-actions"><button className="button button-primary" type="submit">Record adjustment</button></div>
        </form>
      </section>
      <section className="admin-table-panel">
        <p className="eyebrow">Recent transactions</p>
        {transactions.length === 0 ? <p className="table-empty">No transactions yet.</p> : (
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>User</th><th>Type</th><th>Description</th><th>Amount</th><th>When</th></tr></thead><tbody>
            {transactions.map((entry) => <tr key={entry.id}><td>{entry.user.email}</td><td><span className="status-pill status-published">{entry.type}</span></td><td>{entry.description}</td><td className={entry.amount > 0 ? "positive" : ""}>{entry.amount > 0 ? "+" : ""}{entry.amount}</td><td>{entry.createdAt.toLocaleString()}</td></tr>)}
          </tbody></table></div>
        )}
        <nav className="pagination" aria-label="Pagination">
          {page > 1 ? <Link href={`/admin/rewards?page=${page - 1}`}>← Previous</Link> : <span />}
          <small>Page {page} of {totalPages}</small>
          {page < totalPages ? <Link href={`/admin/rewards?page=${page + 1}`}>Next →</Link> : <span />}
        </nav>
      </section>
    </div>
  );
}
