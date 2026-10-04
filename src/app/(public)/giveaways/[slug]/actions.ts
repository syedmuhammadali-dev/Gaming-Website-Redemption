"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getActor } from "@/server/authz";
import { db } from "@/server/db";

export async function enterGiveaway(formData: FormData) { const actor = await getActor(); if (!actor) redirect("/login"); const slug = String(formData.get("slug") || ""); const giveaway = await db.giveaway.findUnique({ where: { slug } }); if (!giveaway || giveaway.status !== "ACTIVE" || giveaway.startDate > new Date() || giveaway.endDate < new Date()) throw new Error("This giveaway is not currently open."); await db.$transaction(async (tx) => { await tx.giveawayEntry.create({ data: { giveawayId: giveaway.id, userId: actor.id } }); await tx.auditLog.create({ data: { userId: actor.id, action: "giveaway_entry", target: `giveaway:${giveaway.id}` } }); }); revalidatePath(`/giveaways/${slug}`); redirect(`/giveaways/${slug}?entered=1`); }
