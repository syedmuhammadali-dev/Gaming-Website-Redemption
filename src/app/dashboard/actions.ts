"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/server/db";

const profileSchema = z.object({ name: z.string().trim().min(2).max(80) });

export async function updateProfile(formData: FormData) { const session = await auth(); if (!session?.user?.id) redirect("/login"); const parsed = profileSchema.safeParse({ name: formData.get("name") }); if (!parsed.success) throw new Error("Please provide a valid display name."); await db.$transaction(async (tx) => { await tx.user.update({ where: { id: session.user.id }, data: { name: parsed.data.name } }); await tx.auditLog.create({ data: { userId: session.user.id, action: "update", target: `profile:${session.user.id}`, metadata: { fields: ["name"] } } }); }); revalidatePath("/dashboard"); redirect("/dashboard?saved=1"); }
