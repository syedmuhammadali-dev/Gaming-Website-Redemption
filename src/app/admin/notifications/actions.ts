"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/server/authz";
import { db } from "@/server/db";

const notificationSchema = z.object({ userId: z.string().cuid(), title: z.string().trim().min(3).max(120), message: z.string().trim().min(5).max(1000) });
export async function createNotification(formData: FormData) { const actor = await requirePermission("notifications:send"); const parsed = notificationSchema.safeParse(Object.fromEntries(formData)); if (!parsed.success) throw new Error("Please check the notification fields."); const notification = await db.notification.create({ data: parsed.data }); await db.auditLog.create({ data: { userId: actor.id, action: "create", target: `notification:${notification.id}`, metadata: { recipient: notification.userId } } }); revalidatePath("/admin/notifications"); revalidatePath("/dashboard"); redirect("/admin/notifications?created=1"); }
