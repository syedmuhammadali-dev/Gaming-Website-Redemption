import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/server/db";
import { requirePagePermission } from "@/server/authz";
import { closeGiveaway, drawWinners, publishWinners, updateWinnerStatus } from "../actions";

export const metadata = { title: "Giveaway | Admin" };
type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string; saved?: string; closed?: string; drawn?: string; published?: string }> };
const pageSize = 25;
const winnerStatuses = ["SELECTED", "NOTIFIED", "CLAIMED", "FORFEITED"] as const;

export default async function GiveawayDetailAdminPage({ params, searchParams }: Props) {
  await requirePagePermission("giveaways:manage");
  const { id } = await params;
  const query = await searchParams;
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const giveaway = await db.giveaway.findUnique({ where: { id }, include: { game: true, _count: { select: { entries: true } } } });
  if (!giveaway) notFound();
  const [entries, winners] = await Promise.all([
    db.giveawayEntry.findMany({ where: { giveawayId: id }, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize, include: { user: { select: { email: true, name: true } }, winner: { select: { status: true } } } }),
    db.giveawayWinner.findMany({ where: { giveawayId: id }, orderBy: { createdAt: "asc" }, include: { user: { select: { email: true, name: true } } } }),
  ]);
  const totalPages = Math.max(1, Math.ceil(giveaway._count.entries / pageSize));
  const notice = query.saved ? "Winner updated." : query.closed ? "Giveaway closed." : query.drawn ? "Winners drawn." : query.published ? "Winners published." : null;
  return (
    <div>
      <header className="admin-topbar">
        <div><p className="eyebrow"><Link href="/admin/giveaways">Giveaways</Link> / {giveaway.game?.name ?? "All games"}</p><h1>{giveaway.title}</h1></div>
        <span className={`status-pill status-${giveaway.status.toLowerCase()}`}>{giveaway.status}</span>
      </header>
      {notice ? <p className="success-note" role="status">{notice}</p> : null}
      <section className="stats-grid">
        <div><span>Entries</span><strong>{giveaway._count.entries}</strong></div>
        <div><span>Winner places</span><strong>{giveaway.winnerCount}</strong></div>
        <div><span>Drawn</span><strong>{winners.length}</strong></div>
        <div><span>Ends</span><strong>{giveaway.endDate.toLocaleDateString()}</strong></div>
      </section>
      <section className="admin-panel">
        <p className="eyebrow">Workflow</p>
        <p className="table-note">1. Close entries. 2. Draw winners at random from eligible entries. 3. Record notification and claim status. 4. Publish winners. Every step is written to the audit log.</p>
        <div className="admin-form-actions">
          {giveaway.status !== "CLOSED" && giveaway.status !== "COMPLETED" ? <form action={closeGiveaway}><input type="hidden" name="id" value={id} /><button className="button button-primary" type="submit">Close giveaway</button></form> : null}
          {giveaway.status === "CLOSED" && winners.length < giveaway.winnerCount ? <form action={drawWinners}><input type="hidden" name="id" value={id} /><button className="button button-primary" type="submit">Draw {giveaway.winnerCount - winners.length} winner(s)</button></form> : null}
          {giveaway.status === "CLOSED" && winners.length > 0 ? <form action={publishWinners}><input type="hidden" name="id" value={id} /><button className="button button-primary" type="submit">Publish winners</button></form> : null}
          <a className="button button-quiet" href={`/admin/giveaways/${id}/export`}>Export participants (CSV)</a>
        </div>
      </section>
      <section className="admin-table-panel">
        <p className="eyebrow">Winners</p>
        {winners.length === 0 ? <p className="table-empty">No winners drawn yet.</p> : (
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Winner</th><th>Status</th><th>Update</th></tr></thead><tbody>
            {winners.map((winner) => (
              <tr key={winner.id}>
                <td>{winner.user.name || "Unnamed"}<small>{winner.user.email}</small></td>
                <td><span className="status-pill status-published">{winner.status}</span></td>
                <td>
                  <form action={updateWinnerStatus} className="inline-form">
                    <input type="hidden" name="winnerId" value={winner.id} />
                    <select name="status" defaultValue={winner.status} aria-label="Winner status">{winnerStatuses.map((status) => <option key={status}>{status}</option>)}</select>
                    <input name="note" defaultValue={winner.note ?? ""} maxLength={500} placeholder="Internal note" aria-label="Internal note" />
                    <button className="button button-quiet" type="submit">Save</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody></table></div>
        )}
      </section>
      <section className="admin-table-panel">
        <p className="eyebrow">Participants</p>
        {entries.length === 0 ? <p className="table-empty">No entries yet.</p> : (
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>User</th><th>Entered</th><th>Result</th></tr></thead><tbody>
            {entries.map((entry) => <tr key={entry.id}><td>{entry.user.name || "Unnamed"}<small>{entry.user.email}</small></td><td>{entry.createdAt.toLocaleString()}</td><td>{entry.winner?.status ?? "—"}</td></tr>)}
          </tbody></table></div>
        )}
        <nav className="pagination" aria-label="Participants pages">
          {page > 1 ? <Link href={`/admin/giveaways/${id}?page=${page - 1}`}>← Previous</Link> : <span />}
          <small>Page {page} of {totalPages}</small>
          {page < totalPages ? <Link href={`/admin/giveaways/${id}?page=${page + 1}`}>Next →</Link> : <span />}
        </nav>
      </section>
    </div>
  );
}
