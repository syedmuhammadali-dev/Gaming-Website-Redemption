"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { redirect } from "next/navigation";
import { requirePermission } from "@/server/authz";
import { db } from "@/server/db";
import { giveawaySchema } from "@/lib/validation";

export async function createGiveaway(formData: FormData) {
  const actor = await requirePermission("giveaways:manage");
  const parsed = giveawaySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Please check the giveaway fields and try again.");
  const data = parsed.data;
  if (data.endDate <= data.startDate) throw new Error("End date must be after the start date.");
  const giveaway = await db.$transaction(async (tx) => {
    const created = await tx.giveaway.create({ data: { gameId: data.gameId || null, title: data.title, slug: data.slug, description: data.description, rewardType: data.rewardType, rewardAmount: data.rewardAmount || null, winnerCount: data.winnerCount, startDate: data.startDate, endDate: data.endDate, eligibility: data.eligibility, rules: data.rules, status: data.status } });
    await tx.auditLog.create({ data: { userId: actor.id, action: data.status === "ACTIVE" ? "publish" : "create", target: `giveaway:${created.id}`, metadata: { slug: created.slug, winnerCount: created.winnerCount } } });
    return created;
  });
  revalidatePath("/admin/giveaways"); revalidatePath("/giveaways"); revalidatePath(`/giveaways/${giveaway.slug}`);
  redirect(`/admin/giveaways?created=${encodeURIComponent(giveaway.slug)}`);
}

async function loadGiveaway(id: string) {
  const giveaway = await db.giveaway.findUnique({ where: { id } });
  if (!giveaway) throw new Error("Giveaway not found.");
  return giveaway;
}

export async function closeGiveaway(formData: FormData) {
  const actor = await requirePermission("giveaways:manage");
  const giveaway = await loadGiveaway(String(formData.get("id") || ""));
  if (giveaway.status === "CLOSED" || giveaway.status === "COMPLETED") throw new Error("This giveaway is already closed.");
  await db.$transaction(async (tx) => {
    await tx.giveaway.update({ where: { id: giveaway.id }, data: { status: "CLOSED" } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "giveaway_close", target: `giveaway:${giveaway.id}` } });
  });
  revalidatePath(`/admin/giveaways/${giveaway.id}`); revalidatePath("/giveaways"); revalidatePath(`/giveaways/${giveaway.slug}`);
  redirect(`/admin/giveaways/${giveaway.id}?closed=1`);
}

/** Draws the remaining winners at random using a CSPRNG; the draw is recorded in the audit log. */
export async function drawWinners(formData: FormData) {
  const actor = await requirePermission("giveaways:manage");
  const giveaway = await loadGiveaway(String(formData.get("id") || ""));
  if (giveaway.status !== "CLOSED") throw new Error("Close the giveaway before drawing winners.");
  if (giveaway.winnersPublishedAt) throw new Error("Winners are already published.");
  await db.$transaction(async (tx) => {
    const existing = await tx.giveawayWinner.count({ where: { giveawayId: giveaway.id } });
    const needed = giveaway.winnerCount - existing;
    if (needed <= 0) throw new Error("All winner places are already filled.");
    const pool = await tx.giveawayEntry.findMany({ where: { giveawayId: giveaway.id, winner: null, user: { suspendedAt: null } }, select: { id: true, userId: true } });
    const chosen: typeof pool = [];
    while (chosen.length < needed && pool.length > 0) chosen.push(pool.splice(randomInt(pool.length), 1)[0]);
    if (chosen.length === 0) throw new Error("There are no eligible entries to draw from.");
    await tx.giveawayWinner.createMany({ data: chosen.map((entry) => ({ giveawayId: giveaway.id, entryId: entry.id, userId: entry.userId })) });
    await tx.auditLog.create({ data: { userId: actor.id, action: "giveaway_draw", target: `giveaway:${giveaway.id}`, metadata: { drawn: chosen.length, entriesInPool: pool.length + chosen.length } } });
  });
  revalidatePath(`/admin/giveaways/${giveaway.id}`);
  redirect(`/admin/giveaways/${giveaway.id}?drawn=1`);
}

export async function updateWinnerStatus(formData: FormData) {
  const actor = await requirePermission("giveaways:manage");
  const parsed = z.object({ winnerId: z.string().cuid(), status: z.enum(["SELECTED", "NOTIFIED", "CLAIMED", "FORFEITED"]), note: z.string().trim().max(500).optional() }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Invalid winner update.");
  const winner = await db.$transaction(async (tx) => {
    const updated = await tx.giveawayWinner.update({ where: { id: parsed.data.winnerId }, data: { status: parsed.data.status, note: parsed.data.note || null } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "giveaway_winner_update", target: `giveaway-winner:${updated.id}`, metadata: { status: updated.status } } });
    return updated;
  });
  revalidatePath(`/admin/giveaways/${winner.giveawayId}`);
  redirect(`/admin/giveaways/${winner.giveawayId}?saved=1`);
}

export async function publishWinners(formData: FormData) {
  const actor = await requirePermission("giveaways:manage");
  const giveaway = await loadGiveaway(String(formData.get("id") || ""));
  if (giveaway.status !== "CLOSED") throw new Error("Only a closed giveaway can have winners published.");
  if ((await db.giveawayWinner.count({ where: { giveawayId: giveaway.id } })) === 0) throw new Error("Draw winners before publishing.");
  await db.$transaction(async (tx) => {
    await tx.giveaway.update({ where: { id: giveaway.id }, data: { status: "COMPLETED", winnersPublishedAt: new Date() } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "giveaway_publish_winners", target: `giveaway:${giveaway.id}` } });
  });
  revalidatePath(`/admin/giveaways/${giveaway.id}`); revalidatePath("/giveaways"); revalidatePath(`/giveaways/${giveaway.slug}`);
  redirect(`/admin/giveaways/${giveaway.id}?published=1`);
}
