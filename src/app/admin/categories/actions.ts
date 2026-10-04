"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "@/server/db";
import { requirePermission } from "@/server/authz";
import { slugify } from "@/lib/slug";

const nameSchema = z.object({ name: z.string().trim().min(2).max(60) });

export async function saveCategory(formData: FormData) {
  const actor = await requirePermission("taxonomy:manage");
  const parsed = nameSchema.safeParse(Object.fromEntries(formData));
  const id = String(formData.get("id") || "");
  const slug = parsed.success ? slugify(parsed.data.name) : "";
  if (!parsed.success || !slug) redirect("/admin/categories?error=invalid");
  try {
    await db.$transaction(async (tx) => {
      const category = id
        ? await tx.category.update({ where: { id }, data: { name: parsed.data.name, slug } })
        : await tx.category.create({ data: { name: parsed.data.name, slug } });
      await tx.auditLog.create({ data: { userId: actor.id, action: id ? "update" : "create", target: `category:${category.id}`, metadata: { name: category.name } } });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") redirect("/admin/categories?error=duplicate");
    throw error;
  }
  revalidatePath("/admin/categories");
  redirect("/admin/categories?saved=1");
}

export async function deleteCategory(formData: FormData) {
  const actor = await requirePermission("taxonomy:manage");
  const id = String(formData.get("id") || "");
  if (!id) throw new Error("Category id is required.");
  await db.$transaction(async (tx) => {
    await tx.category.delete({ where: { id } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "delete", target: `category:${id}` } });
  });
  revalidatePath("/admin/categories");
  redirect("/admin/categories?deleted=1");
}
