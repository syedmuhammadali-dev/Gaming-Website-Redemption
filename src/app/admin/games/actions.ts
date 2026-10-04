"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "@/server/db";
import { requirePermission } from "@/server/authz";
import { slugify } from "@/lib/slug";

const gameSchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(500).optional(),
  logoUrl: z.string().trim().url().max(500).optional().or(z.literal("")),
});

export async function saveGame(formData: FormData) {
  const actor = await requirePermission("taxonomy:manage");
  const parsed = gameSchema.safeParse(Object.fromEntries(formData));
  const id = String(formData.get("id") || "");
  const slug = parsed.success ? slugify(parsed.data.name) : "";
  if (!parsed.success || !slug) redirect("/admin/games?error=invalid");
  const data = { name: parsed.data.name, slug, description: parsed.data.description || null, logoUrl: parsed.data.logoUrl || null };
  try {
    await db.$transaction(async (tx) => {
      const game = id ? await tx.game.update({ where: { id }, data }) : await tx.game.create({ data });
      await tx.auditLog.create({ data: { userId: actor.id, action: id ? "update" : "create", target: `game:${game.id}`, metadata: { name: game.name } } });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") redirect("/admin/games?error=duplicate");
    throw error;
  }
  revalidatePath("/admin/games");
  redirect("/admin/games?saved=1");
}

export async function deleteGame(formData: FormData) {
  const actor = await requirePermission("codes:delete");
  const id = String(formData.get("id") || "");
  if (!id) throw new Error("Game id is required.");
  const codes = await db.redeemCode.count({ where: { gameId: id } });
  if (codes > 0) redirect("/admin/games?error=in-use");
  await db.$transaction(async (tx) => {
    await tx.game.delete({ where: { id } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "delete", target: `game:${id}` } });
  });
  revalidatePath("/admin/games");
  redirect("/admin/games?deleted=1");
}
