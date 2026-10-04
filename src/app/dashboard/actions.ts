"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { compare, hash } from "bcryptjs";
import { z } from "zod";
import { consumeRateLimit } from "@/server/rate-limit";
import { getActor } from "@/server/authz";
import { db } from "@/server/db";

const profileSchema = z.object({ name: z.string().trim().min(2).max(80) });

export async function updateProfile(formData: FormData) { const actor = await getActor(); if (!actor) redirect("/login"); const parsed = profileSchema.safeParse({ name: formData.get("name") }); if (!parsed.success) throw new Error("Please provide a valid display name."); await db.$transaction(async (tx) => { await tx.user.update({ where: { id: actor.id }, data: { name: parsed.data.name } }); await tx.auditLog.create({ data: { userId: actor.id, action: "update", target: `profile:${actor.id}`, metadata: { fields: ["name"] } } }); }); revalidatePath("/dashboard"); redirect("/dashboard?saved=1"); }

const passwordSchema = z.object({ currentPassword: z.string().min(8).max(128), newPassword: z.string().min(10).max(128) });

export async function changePassword(formData: FormData) {
  const actor = await getActor();
  if (!actor) redirect("/login");
  if (!(await consumeRateLimit(`password:${actor.id}`, 5, 900))) redirect("/dashboard?password=rate");
  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success || parsed.data.currentPassword === parsed.data.newPassword) redirect("/dashboard?password=invalid");
  const user = await db.user.findUnique({ where: { id: actor.id }, select: { passwordHash: true } });
  if (!user?.passwordHash || !(await compare(parsed.data.currentPassword, user.passwordHash))) redirect("/dashboard?password=wrong");
  const passwordHash = await hash(parsed.data.newPassword, 12);
  await db.$transaction(async (tx) => {
    await tx.user.update({ where: { id: actor.id }, data: { passwordHash } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "update", target: `password:${actor.id}` } });
  });
  redirect("/dashboard?password=changed");
}

export async function markNotificationsRead() {
  const actor = await getActor();
  if (!actor) redirect("/login");
  await db.notification.updateMany({ where: { userId: actor.id, readAt: null }, data: { readAt: new Date() } });
  revalidatePath("/dashboard");
  redirect("/dashboard");
}
