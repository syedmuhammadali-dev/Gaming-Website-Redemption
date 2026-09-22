"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/server/db";
import { canManageContent } from "@/lib/permissions";
import { articleSchema } from "@/lib/validation";

export async function createArticle(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id || !canManageContent(session.user.role)) throw new Error("You are not authorized to create articles.");

  const parsed = articleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Please check the article fields and try again.");
  const data = parsed.data;
  const article = await db.$transaction(async (tx) => {
    const created = await tx.article.create({ data: { title: data.title, slug: data.slug, excerpt: data.excerpt || null, content: data.content, categoryId: data.categoryId || null, gameId: data.gameId || null, status: data.status, publishedAt: data.status === "PUBLISHED" ? new Date() : null } });
    await tx.auditLog.create({ data: { userId: session.user.id, action: data.status === "PUBLISHED" ? "publish" : "create", target: `article:${created.id}`, metadata: { slug: created.slug } } });
    return created;
  });
  revalidatePath("/admin/articles");
  revalidatePath(`/articles/${article.slug}`);
  redirect(`/admin/articles?created=${encodeURIComponent(article.slug)}`);
}
