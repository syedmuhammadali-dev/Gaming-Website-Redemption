"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/server/db";
import { requirePermission } from "@/server/authz";

const schema = z.object({
  email: z.string().trim().toLowerCase().email(),
  amount: z.coerce.number().int().min(-100000).max(100000).refine((value) => value !== 0, "Amount cannot be zero."),
  reason: z.string().trim().min(5).max(200),
});

/** Manual correction of a virtual points balance. Always recorded as a ledger transaction and an audit entry. */
export async function adjustPoints(formData: FormData) {
  const actor = await requirePermission("rewards:manage");
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/admin/rewards?error=invalid");
  const { email, amount, reason } = parsed.data;
  const user = await db.user.findUnique({ where: { email }, select: { id: true, pointsBalance: true } });
  if (!user) redirect("/admin/rewards?error=not-found");
  if (user.pointsBalance + amount < 0) redirect("/admin/rewards?error=negative");
  await db.$transaction(async (tx) => {
    const updated = await tx.user.updateMany({ where: { id: user.id, pointsBalance: { gte: amount < 0 ? -amount : 0 } }, data: { pointsBalance: { increment: amount } } });
    if (updated.count !== 1) throw new Error("Balance changed; please retry.");
    const entry = await tx.pointTransaction.create({ data: { userId: user.id, amount, type: "ADMIN_ADJUSTMENT", description: reason } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "points_adjustment", target: `user:${user.id}`, metadata: { amount, reason, transactionId: entry.id } } });
  });
  revalidatePath("/admin/rewards");
  redirect("/admin/rewards?saved=1");
}
