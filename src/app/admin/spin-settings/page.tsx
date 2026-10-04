import { db } from "@/server/db";
import { requirePagePermission } from "@/server/authz";
import { saveSpinConfig, saveSpinOutcome, deleteSpinOutcome } from "./actions";

export const metadata = { title: "Spin settings | Admin" };
type Props = { searchParams: Promise<{ saved?: string; deleted?: string }> };

export default async function SpinSettingsPage({ searchParams }: Props) {
  await requirePagePermission("spin:configure");
  const query = await searchParams;
  const [config, outcomes] = await Promise.all([
    db.spinConfig.findFirst({ orderBy: { updatedAt: "desc" } }),
    db.spinOutcome.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  const totalWeight = outcomes.filter((o) => o.active).reduce((sum, o) => sum + o.weight, 0);
  return (
    <div>
      <header className="admin-topbar"><div><p className="eyebrow">Entertainment rewards</p><h1>Spin settings</h1></div></header>
      {query.saved ? <p className="success-note" role="status">Settings saved.</p> : null}
      {query.deleted ? <p className="success-note" role="status">Outcome deleted.</p> : null}
      <section className="admin-form-panel">
        <p className="eyebrow">Limits</p>
        <form action={saveSpinConfig} className="admin-form">
          <div className="admin-form-row">
            <label>Spins per day<input name="dailySpinLimit" type="number" min={1} max={20} defaultValue={config?.dailySpinLimit ?? 1} required /></label>
            <label>Cooldown (seconds)<input name="cooldownSeconds" type="number" min={0} max={604800} defaultValue={config?.cooldownSeconds ?? 86400} required /></label>
          </div>
          <label className="check-label"><input name="enabled" type="checkbox" defaultChecked={config?.enabled ?? true} /> Spin &amp; Win enabled</label>
          <div className="admin-form-actions"><button className="button button-primary" type="submit">Save limits</button></div>
        </form>
      </section>
      <section className="admin-table-panel">
        <p className="eyebrow">Outcomes (virtual points only)</p>
        <p className="table-note">Chance of an outcome = its weight ÷ total active weight ({totalWeight}). Points have no cash value. The server alone decides results.</p>
        {outcomes.length === 0 ? <p className="table-empty">No outcomes configured. Built-in defaults are used until you add some.</p> : (
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Outcome</th></tr></thead><tbody>
            {outcomes.map((o) => (
              <tr key={o.id}>
                <td>
                  <form action={saveSpinOutcome} className="inline-form">
                    <input type="hidden" name="id" value={o.id} />
                    <input name="label" defaultValue={o.label} required minLength={2} maxLength={40} aria-label="Label" />
                    <input name="points" type="number" min={0} defaultValue={o.points} aria-label="Points" />
                    <input name="weight" type="number" min={0} defaultValue={o.weight} aria-label="Weight" />
                    <span>{o.active && totalWeight ? `${((o.weight / totalWeight) * 100).toFixed(1)}%` : "—"}</span>
                    <label className="check-label"><input name="active" type="checkbox" defaultChecked={o.active} /> Active</label>
                    <button className="button button-quiet" type="submit">Save</button>
                    <button className="button button-quiet" formAction={deleteSpinOutcome} type="submit">Delete</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody></table></div>
        )}
      </section>
      <section className="admin-form-panel">
        <p className="eyebrow">Add outcome</p>
        <form action={saveSpinOutcome} className="admin-form">
          <div className="admin-form-row">
            <label>Label<input name="label" required minLength={2} maxLength={40} /></label>
            <label>Points<input name="points" type="number" min={0} defaultValue={10} required /></label>
            <label>Weight<input name="weight" type="number" min={0} defaultValue={10} required /></label>
          </div>
          <div className="admin-form-actions"><button className="button button-primary" type="submit">Add outcome</button></div>
        </form>
      </section>
    </div>
  );
}
