"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { auth } from "@/auth";
import { db } from "@/server/db";

export async function updateUserRole(formData: FormData) { const session = await auth(); if (session?.user?.role !== "SUPER_ADMIN") throw new Error("Only a super admin can change roles."); const userId = String(formData.get("userId") || ""); const nextRole = String(formData.get("role") || "") as UserRole; if (!userId || !Object.values(UserRole).includes(nextRole)) throw new Error("Invalid user role."); if (userId === session.user.id && nextRole !== "SUPER_ADMIN") throw new Error("You cannot demote your own account."); const updated = await db.user.update({ where: { id: userId }, data: { role: nextRole }, select: { id: true, role: true } }); await db.auditLog.create({ data: { userId: session.user.id, action: "user_moderation", target: `user:${updated.id}`, metadata: { role: updated.role } } }); revalidatePath("/admin/users"); redirect("/admin/users?saved=1"); }
