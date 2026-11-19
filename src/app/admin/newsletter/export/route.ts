import { db } from "@/server/db";
import { getActor } from "@/server/authz";
import { can } from "@/lib/permissions";
import { csvCell } from "@/lib/csv";

export async function GET() {
  const actor = await getActor();
  if (!actor || !can(actor.role, "newsletter:manage")) return new Response("Unauthorized", { status: 401 });
  const subscribers = await db.newsletterSubscriber.findMany({ where: { unsubscribedAt: null }, orderBy: { createdAt: "asc" }, select: { email: true, source: true, consentAt: true, unsubscribeToken: true } });
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const rows = [
    ["email", "source", "consent_at", "unsubscribe_url"],
    ...subscribers.map((subscriber) => [subscriber.email, subscriber.source ?? "", subscriber.consentAt.toISOString(), `${baseUrl}/newsletter/unsubscribe?token=${encodeURIComponent(subscriber.unsubscribeToken)}`]),
  ];
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
  await db.auditLog.create({ data: { userId: actor.id, action: "newsletter_export", target: "newsletter:subscribers", metadata: { rows: subscribers.length } } });
  return new Response(`${csv}\n`, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="newsletter-subscribers.csv"`, "Cache-Control": "private, no-store" } });
}
