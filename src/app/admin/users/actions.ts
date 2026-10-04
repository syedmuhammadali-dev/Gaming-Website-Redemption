"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { requirePermission } from "@/server/authz";
import { db } from "@/server/db";

export async function updateUserRole(formData: FormData) { const actor = await requirePermission("admins:manage"); const userId = String(formData.get("userId") || ""); const nextRole = String(formData.get("role") || "") as UserRole; if (!userId || !Object.values(UserRole).includes(nextRole)) throw new Error("Invalid user role."); if (userId === actor.id && nextRole !== "SUPER_ADMIN") throw new Error("You cannot demote your own account."); const updated = await db.user.update({ where: { id: userId }, data: { role: nextRole }, select: { id: true, role: true } }); await db.auditLog.create({ data: { userId: actor.id, action: "user_moderation", target: `user:${updated.id}`, metadata: { role: updated.role } } }); revalidatePath("/admin/users"); redirect("/admin/users?saved=1"); }
