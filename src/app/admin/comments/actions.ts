"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/server/db";
import { requirePermission } from "@/server/authz";

const schema = z.object({ id: z.string().cuid(), status: z.enum(["APPROVED", "REJECTED", "HIDDEN"]) });

export async function moderateComment(formData: FormData) {
  const actor = await requirePermission("reports:moderate");
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Invalid moderation request.");
  const comment = await db.$transaction(async (tx) => {
    const updated = await tx.comment.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status }, include: { article: { select: { slug: true } } } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "comment_moderation", target: `comment:${updated.id}`, metadata: { status: updated.status } } });
    return updated;
  });
  revalidatePath("/admin/comments");
  revalidatePath(`/articles/${comment.article.slug}`);
  redirect("/admin/comments?saved=1");
}
