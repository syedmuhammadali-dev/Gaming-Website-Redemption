"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { canManageContent } from "@/lib/permissions";
import { db } from "@/server/db";
import { giveawaySchema } from "@/lib/validation";

export async function createGiveaway(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id || !canManageContent(session.user.role)) throw new Error("You are not authorized to create giveaways.");
  const parsed = giveawaySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Please check the giveaway fields and try again.");
  const data = parsed.data;
  if (data.endDate <= data.startDate) throw new Error("End date must be after the start date.");
  const giveaway = await db.$transaction(async (tx) => {
    const created = await tx.giveaway.create({ data: { gameId: data.gameId || null, title: data.title, slug: data.slug, description: data.description, rewardType: data.rewardType, rewardAmount: data.rewardAmount || null, winnerCount: data.winnerCount, startDate: data.startDate, endDate: data.endDate, eligibility: data.eligibility, rules: data.rules, status: data.status } });
    await tx.auditLog.create({ data: { userId: session.user.id, action: data.status === "ACTIVE" ? "publish" : "create", target: `giveaway:${created.id}`, metadata: { slug: created.slug, winnerCount: created.winnerCount } } });
    return created;
  });
  revalidatePath("/admin/giveaways"); revalidatePath("/giveaways"); revalidatePath(`/giveaways/${giveaway.slug}`);
  redirect(`/admin/giveaways?created=${encodeURIComponent(giveaway.slug)}`);
}
