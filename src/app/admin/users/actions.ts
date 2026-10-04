"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/server/db";
import { requirePermission } from "@/server/authz";
import { can, isStaff } from "@/lib/permissions";

const schema = z.object({ userId: z.string().cuid(), suspend: z.enum(["1", "0"]), reason: z.string().trim().max(300).optional() });

export async function setUserSuspension(formData: FormData) {
  const actor = await requirePermission("users:moderate");
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Invalid moderation request.");
  const { userId, reason } = parsed.data;
  const suspend = parsed.data.suspend === "1";
  if (userId === actor.id) throw new Error("You cannot moderate your own account.");
  const target = await db.user.findUnique({ where: { id: userId }, select: { id: true, role: true } });
  if (!target) throw new Error("User not found.");
  // Only people who can manage staff may suspend a staff account.
  if (isStaff(target.role) && !can(actor.role, "admins:manage")) throw new Error("You cannot moderate staff accounts.");
  await db.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId }, data: { suspendedAt: suspend ? new Date() : null } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "user_moderation", target: `user:${userId}`, metadata: { suspended: suspend, reason: reason || null } } });
  });
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}
