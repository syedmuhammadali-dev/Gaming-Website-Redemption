import { db } from "@/server/db";
import { getActor } from "@/server/authz";
import { can } from "@/lib/permissions";

// Spreadsheet apps execute cells beginning with these characters as formulas.
function csvCell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const actor = await getActor();
  if (!actor || !can(actor.role, "giveaways:manage")) return new Response("Forbidden", { status: 403 });
  const { id } = await params;
  const giveaway = await db.giveaway.findUnique({ where: { id }, select: { id: true, slug: true } });
  if (!giveaway) return new Response("Not found", { status: 404 });
  const entries = await db.giveawayEntry.findMany({ where: { giveawayId: id }, orderBy: { createdAt: "asc" }, include: { user: { select: { email: true, name: true } }, winner: { select: { status: true } } } });
  await db.auditLog.create({ data: { userId: actor.id, action: "giveaway_export", target: `giveaway:${id}`, metadata: { rows: entries.length } } });
  const rows = [["Entry ID", "Name", "Email", "Entered at (UTC)", "Winner status"], ...entries.map((e) => [e.id, e.user.name ?? "", e.user.email, e.createdAt.toISOString(), e.winner?.status ?? ""])];
  const body = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  return new Response(body, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="giveaway-${giveaway.slug}-participants.csv"`, "cache-control": "no-store" } });
}
