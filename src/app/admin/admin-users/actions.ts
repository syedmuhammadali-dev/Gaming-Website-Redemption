"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/server/db";
import { requirePermission } from "@/server/authz";

const roleSchema = z.enum(["USER", "MODERATOR", "EDITOR", "ADMIN", "SUPER_ADMIN"]);

/** Promote an existing registered account (by email) or change/revoke a staff role. */
export async function setStaffRole(formData: FormData) {
  const actor = await requirePermission("admins:manage");
  const parsed = z.object({ email: z.string().trim().toLowerCase().email(), role: roleSchema }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/admin/admin-users?error=invalid");
  const { email, role } = parsed.data;
  const target = await db.user.findUnique({ where: { email }, select: { id: true, role: true } });
  if (!target) redirect("/admin/admin-users?error=not-found");
  if (target.id === actor.id && role !== "SUPER_ADMIN") redirect("/admin/admin-users?error=self");
  if (target.role === "SUPER_ADMIN" && role !== "SUPER_ADMIN" && (await db.user.count({ where: { role: "SUPER_ADMIN", suspendedAt: null } })) <= 1) redirect("/admin/admin-users?error=last-super");
  await db.$transaction(async (tx) => {
    await tx.user.update({ where: { id: target.id }, data: { role } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "role_change", target: `user:${target.id}`, metadata: { from: target.role, to: role } } });
  });
  revalidatePath("/admin/admin-users");
  redirect("/admin/admin-users?saved=1");
}
