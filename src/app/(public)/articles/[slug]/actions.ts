"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/server/db";
import { getActor } from "@/server/authz";
import { consumeRateLimit } from "@/server/rate-limit";
import { publishedArticleWhere } from "@/server/queries";

const schema = z.object({ slug: z.string().min(2).max(120), body: z.string().trim().min(3).max(1000) });

export async function addComment(formData: FormData) {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`/articles/${String(formData.get("slug") || "")}?comment=invalid#comments`);
  const { slug, body } = parsed.data;
  const actor = await getActor();
  if (!actor) redirect("/login");
  if (!(await consumeRateLimit(`comment:${actor.id}`, 5, 600))) redirect(`/articles/${slug}?comment=rate#comments`);
  const article = await db.article.findFirst({ where: { slug, ...publishedArticleWhere() }, select: { id: true } });
  if (!article) redirect("/gaming-guides");
  // New comments are held for moderation; React escapes the text when it is shown.
  await db.comment.create({ data: { articleId: article.id, userId: actor.id, body, status: "PENDING" } });
  revalidatePath(`/articles/${slug}`);
  redirect(`/articles/${slug}?comment=sent#comments`);
}
