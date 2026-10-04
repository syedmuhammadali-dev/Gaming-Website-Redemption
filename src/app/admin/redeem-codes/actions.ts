"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePermission } from "@/server/authz";
import { db } from "@/server/db";
import { redeemCodeSchema } from "@/lib/validation";

export async function createRedeemCode(formData: FormData) {
  const actor = await requirePermission("codes:write");
  const parsed = redeemCodeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Please check the code fields and try again.");
  const data = parsed.data;
  const code = await db.$transaction(async (tx) => {
    const created = await tx.redeemCode.create({ data: { gameId: data.gameId, code: data.code, title: data.title, description: data.description, region: data.region || null, sourceReference: data.sourceReference || null, expiryDate: data.expiryDate || null, status: data.status, verificationStatus: data.verificationStatus, publishedAt: data.verificationStatus === "VERIFIED" ? new Date() : null } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "create", target: `redeem-code:${created.id}`, metadata: { code: created.code, verificationStatus: created.verificationStatus } } });
    return created;
  });
  revalidatePath("/admin/redeem-codes");
  revalidatePath("/redeem-codes");
  redirect(`/admin/redeem-codes?created=${encodeURIComponent(code.id)}`);
}

export async function updateRedeemCode(formData: FormData) {
  const actor = await requirePermission("codes:write");
  const id = String(formData.get("id") || "");
  const parsed = redeemCodeSchema.safeParse(Object.fromEntries(formData));
  if (!id || !parsed.success) throw new Error("Please check the code fields and try again.");
  const data = parsed.data;
  const updated = await db.$transaction(async (tx) => {
    const code = await tx.redeemCode.update({ where: { id }, data: { gameId: data.gameId, code: data.code, title: data.title, description: data.description, region: data.region || null, sourceReference: data.sourceReference || null, expiryDate: data.expiryDate || null, status: data.status, verificationStatus: data.verificationStatus, publishedAt: data.verificationStatus === "VERIFIED" ? new Date() : null } });
    await tx.auditLog.create({ data: { userId: actor.id, action: data.verificationStatus === "VERIFIED" ? "publish" : "update", target: `redeem-code:${code.id}`, metadata: { status: code.status, verificationStatus: code.verificationStatus } } });
    return code;
  });
  revalidatePath("/admin/redeem-codes"); revalidatePath(`/admin/redeem-codes/${updated.id}`); revalidatePath("/redeem-codes"); revalidatePath(`/redeem-codes/${updated.id}`);
  redirect(`/admin/redeem-codes/${updated.id}?saved=1`);
}

export async function deleteRedeemCode(formData: FormData) {
  const actor = await requirePermission("codes:delete");
  const id = String(formData.get("id") || "");
  if (!id) throw new Error("Code id is required.");
  await db.$transaction(async (tx) => { await tx.redeemCode.delete({ where: { id } }); await tx.auditLog.create({ data: { userId: actor.id, action: "delete", target: `redeem-code:${id}` } }); });
  revalidatePath("/admin/redeem-codes"); revalidatePath("/redeem-codes"); redirect("/admin/redeem-codes?deleted=1");
}
