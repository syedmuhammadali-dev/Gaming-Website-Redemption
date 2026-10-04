import { db } from "@/server/db";
import { can } from "@/lib/permissions";
import { requirePagePermission } from "@/server/authz";
import { ConfirmButton } from "@/components/confirm-button";
import { saveGame, deleteGame } from "./actions";

export const metadata = { title: "Games | Admin" };
type Props = { searchParams: Promise<{ saved?: string; deleted?: string; error?: string }> };
const errors: Record<string, string> = { duplicate: "A game with that name already exists.", "in-use": "This game still has redeem codes and cannot be deleted.", invalid: "Please check the fields." };

export default async function GamesPage({ searchParams }: Props) {
  const actor = await requirePagePermission("taxonomy:manage");
  const query = await searchParams;
  const games = await db.game.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { codes: true, articles: true, events: true } } } });
  return (
    <div>
      <header className="admin-topbar"><div><p className="eyebrow">Catalogue</p><h1>Games</h1></div></header>
      {query.saved ? <p className="success-note" role="status">Game saved.</p> : null}
      {query.deleted ? <p className="success-note" role="status">Game deleted.</p> : null}
      {query.error ? <p className="form-error" role="alert">{errors[query.error] ?? errors.invalid}</p> : null}
      <section className="admin-form-panel">
        <p className="eyebrow">Add game</p>
        <form action={saveGame} className="admin-form">
          <div className="admin-form-row"><label>Name<input name="name" required minLength={2} maxLength={60} /></label><label>Logo URL (optional)<input name="logoUrl" type="url" maxLength={500} /></label></div>
          <label>Description<textarea name="description" rows={2} maxLength={500} /></label>
          <div className="admin-form-actions"><button className="button button-primary" type="submit">Add game</button></div>
        </form>
      </section>
      <section className="admin-table-panel">
        <p className="eyebrow">All games</p>
        {games.length === 0 ? <p className="table-empty">No games yet.</p> : (
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Game</th><th>Usage</th></tr></thead><tbody>
            {games.map((game) => (
              <tr key={game.id}>
                <td>
                  <form action={saveGame} className="inline-form">
                    <input type="hidden" name="id" value={game.id} />
                    <input name="name" defaultValue={game.name} required minLength={2} maxLength={60} aria-label="Game name" />
                    <input name="logoUrl" defaultValue={game.logoUrl ?? ""} placeholder="Logo URL" aria-label="Logo URL" />
                    <input name="description" defaultValue={game.description ?? ""} placeholder="Description" aria-label="Description" />
                    <button className="button button-quiet" type="submit">Save</button>
                  </form>
                </td>
                <td>
                  {game._count.codes} codes · {game._count.articles} articles · {game._count.events} events
                  {can(actor.role, "codes:delete") ? <form action={deleteGame} className="inline-form"><input type="hidden" name="id" value={game.id} /><ConfirmButton label="Delete" title="Delete game?" message={`"${game.name}" will be removed. Articles and events keep existing without a game.`} /></form> : null}
                </td>
              </tr>
            ))}
          </tbody></table></div>
        )}
      </section>
    </div>
  );
}
