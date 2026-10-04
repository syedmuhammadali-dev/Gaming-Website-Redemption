"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getActor } from "@/server/authz";
import { db } from "@/server/db";

const profileSchema = z.object({ name: z.string().trim().min(2).max(80) });

export async function updateProfile(formData: FormData) { const actor = await getActor(); if (!actor) redirect("/login"); const parsed = profileSchema.safeParse({ name: formData.get("name") }); if (!parsed.success) throw new Error("Please provide a valid display name."); await db.$transaction(async (tx) => { await tx.user.update({ where: { id: actor.id }, data: { name: parsed.data.name } }); await tx.auditLog.create({ data: { userId: actor.id, action: "update", target: `profile:${actor.id}`, metadata: { fields: ["name"] } } }); }); revalidatePath("/dashboard"); redirect("/dashboard?saved=1"); }
