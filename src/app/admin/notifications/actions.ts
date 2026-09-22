"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/server/db";

const notificationSchema = z.object({ userId: z.string().cuid(), title: z.string().trim().min(3).max(120), message: z.string().trim().min(5).max(1000) });
export async function createNotification(formData: FormData) { const session = await auth(); if (!session?.user?.id || (session.user.role !== "SUPER_ADMIN" && session.user.role !== "ADMIN")) throw new Error("You are not authorized to create notifications."); const parsed = notificationSchema.safeParse(Object.fromEntries(formData)); if (!parsed.success) throw new Error("Please check the notification fields."); const notification = await db.notification.create({ data: parsed.data }); await db.auditLog.create({ data: { userId: session.user.id, action: "create", target: `notification:${notification.id}`, metadata: { recipient: notification.userId } } }); revalidatePath("/admin/notifications"); revalidatePath("/dashboard"); redirect("/admin/notifications?created=1"); }
