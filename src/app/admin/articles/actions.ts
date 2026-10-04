"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { db } from "@/server/db";
import { requirePermission } from "@/server/authz";
import { articleSchema } from "@/lib/validation";
import { slugify } from "@/lib/slug";

function parseForm(formData: FormData, fallbackPath: string) {
  const parsed = articleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path.join(".") || "form";
    redirect(`${fallbackPath}${fallbackPath.includes("?") ? "&" : "?"}error=${encodeURIComponent(`Please check "${field}".`)}`);
  }
  const data = parsed.data;
  const tagNames = [...new Set((data.tags ?? "").split(",").map((tag) => tag.trim()).filter(Boolean))].slice(0, 10);
  const tags = tagNames.map((name) => ({ name: name.slice(0, 40), slug: slugify(name) })).filter((tag) => tag.slug);
  return { data, tags };
}

function articleFields(data: ReturnType<typeof parseForm>["data"], existingPublishedAt: Date | null) {
  const publishAt = data.publishAt instanceof Date ? data.publishAt : null;
  return {
    title: data.title,
    slug: data.slug,
    excerpt: data.excerpt || null,
    content: data.content,
    categoryId: data.categoryId || null,
    gameId: data.gameId || null,
    status: data.status,
    featured: data.featured === "on",
    seoTitle: data.seoTitle || null,
    metaDescription: data.metaDescription || null,
    canonicalUrl: data.canonicalUrl || null,
    ogImageUrl: data.ogImageUrl || null,
    featuredImage: data.featuredImage || null,
    // A future publishAt on a PUBLISHED article is a scheduled publication: public queries only show articles whose publishedAt has passed.
    publishedAt: data.status === "PUBLISHED" ? (publishAt ?? existingPublishedAt ?? new Date()) : existingPublishedAt,
  };
}

async function syncTags(tx: Prisma.TransactionClient, articleId: string, tags: { name: string; slug: string }[]) {
  await tx.articleTag.deleteMany({ where: { articleId } });
  for (const tag of tags) {
    const record = await tx.tag.upsert({ where: { slug: tag.slug }, create: tag, update: {} });
    await tx.articleTag.create({ data: { articleId, tagId: record.id } });
  }
}

function refresh(slug: string) {
  revalidatePath("/admin/articles");
  revalidatePath("/gaming-guides");
  revalidatePath("/");
  revalidatePath(`/articles/${slug}`);
  revalidatePath("/sitemap.xml");
}

function handleSaveError(error: unknown, path: string): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") redirect(`${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent("That slug is already used by another article.")}`);
  throw error;
}

export async function createArticle(formData: FormData) {
  const actor = await requirePermission("content:write");
  const { data, tags } = parseForm(formData, "/admin/articles/new");
  let created;
  try {
    created = await db.$transaction(async (tx) => {
      const article = await tx.article.create({ data: { ...articleFields(data, null), authorId: actor.id } });
      await syncTags(tx, article.id, tags);
      await tx.auditLog.create({ data: { userId: actor.id, action: data.status === "PUBLISHED" ? "publish" : "create", target: `article:${article.id}`, metadata: { slug: article.slug } } });
      return article;
    });
  } catch (error) {
    handleSaveError(error, "/admin/articles/new");
  }
  refresh(created.slug);
  redirect(`/admin/articles/${created.id}?saved=1`);
}

export async function updateArticle(formData: FormData) {
  const actor = await requirePermission("content:write");
  const id = String(formData.get("id") || "");
  const path = `/admin/articles/${id}`;
  const existing = await db.article.findUnique({ where: { id }, select: { slug: true, status: true, publishedAt: true } });
  if (!existing) throw new Error("Article not found.");
  const { data, tags } = parseForm(formData, path);
  let updated;
  try {
    updated = await db.$transaction(async (tx) => {
      const article = await tx.article.update({ where: { id }, data: articleFields(data, existing.publishedAt) });
      await syncTags(tx, article.id, tags);
      const action = existing.status !== "PUBLISHED" && article.status === "PUBLISHED" ? "publish" : existing.status === "PUBLISHED" && article.status !== "PUBLISHED" ? "unpublish" : "update";
      await tx.auditLog.create({ data: { userId: actor.id, action, target: `article:${article.id}`, metadata: { slug: article.slug } } });
      return article;
    });
  } catch (error) {
    handleSaveError(error, path);
  }
  refresh(existing.slug);
  refresh(updated.slug);
  redirect(`${path}?saved=1`);
}

export async function setArticleStatus(formData: FormData) {
  const actor = await requirePermission("content:write");
  const id = String(formData.get("id") || "");
  const publish = formData.get("status") === "PUBLISHED";
  const existing = await db.article.findUnique({ where: { id }, select: { slug: true, publishedAt: true } });
  if (!existing) throw new Error("Article not found.");
  await db.$transaction(async (tx) => {
    await tx.article.update({ where: { id }, data: { status: publish ? "PUBLISHED" : "DRAFT", publishedAt: publish ? (existing.publishedAt ?? new Date()) : existing.publishedAt } });
    await tx.auditLog.create({ data: { userId: actor.id, action: publish ? "publish" : "unpublish", target: `article:${id}`, metadata: { slug: existing.slug } } });
  });
  refresh(existing.slug);
  redirect("/admin/articles?updated=1");
}

export async function deleteArticle(formData: FormData) {
  const actor = await requirePermission("content:delete");
  const id = String(formData.get("id") || "");
  const existing = await db.article.findUnique({ where: { id }, select: { slug: true, title: true } });
  if (!existing) throw new Error("Article not found.");
  await db.$transaction(async (tx) => {
    await tx.article.delete({ where: { id } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "delete", target: `article:${id}`, metadata: { slug: existing.slug, title: existing.title } } });
  });
  refresh(existing.slug);
  redirect("/admin/articles?deleted=1");
}
