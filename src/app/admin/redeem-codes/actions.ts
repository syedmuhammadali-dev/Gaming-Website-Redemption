"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/server/db";
import { canManageContent } from "@/lib/permissions";
import { redeemCodeSchema } from "@/lib/validation";

export async function createRedeemCode(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id || !canManageContent(session.user.role)) throw new Error("You are not authorized to create redeem codes.");
  const parsed = redeemCodeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Please check the code fields and try again.");
  const data = parsed.data;
  const code = await db.$transaction(async (tx) => {
    const created = await tx.redeemCode.create({ data: { gameId: data.gameId, code: data.code, title: data.title, description: data.description, region: data.region || null, sourceReference: data.sourceReference || null, expiryDate: data.expiryDate || null, status: data.status, verificationStatus: data.verificationStatus, publishedAt: data.verificationStatus === "VERIFIED" ? new Date() : null } });
    await tx.auditLog.create({ data: { userId: session.user.id, action: "create", target: `redeem-code:${created.id}`, metadata: { code: created.code, verificationStatus: created.verificationStatus } } });
    return created;
  });
  revalidatePath("/admin/redeem-codes");
  revalidatePath("/redeem-codes");
  redirect(`/admin/redeem-codes?created=${encodeURIComponent(code.id)}`);
}
