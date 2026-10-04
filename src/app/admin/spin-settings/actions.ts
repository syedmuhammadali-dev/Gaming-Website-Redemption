"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/server/db";
import { requirePermission } from "@/server/authz";

const configSchema = z.object({
  dailySpinLimit: z.coerce.number().int().min(1).max(20),
  cooldownSeconds: z.coerce.number().int().min(0).max(604800),
  enabled: z.string().optional(),
});
const outcomeSchema = z.object({
  label: z.string().trim().min(2).max(40),
  points: z.coerce.number().int().min(0).max(10000),
  weight: z.coerce.number().int().min(0).max(1000),
});

export async function saveSpinConfig(formData: FormData) {
  const actor = await requirePermission("spin:configure");
  const parsed = configSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Please check the spin settings.");
  const data = { dailySpinLimit: parsed.data.dailySpinLimit, cooldownSeconds: parsed.data.cooldownSeconds, enabled: parsed.data.enabled === "on" };
  await db.$transaction(async (tx) => {
    await tx.spinConfig.upsert({ where: { id: "default-spin-config" }, create: { id: "default-spin-config", ...data }, update: data });
    await tx.auditLog.create({ data: { userId: actor.id, action: "settings_change", target: "spin-config", metadata: data } });
  });
  revalidatePath("/admin/spin-settings");
  redirect("/admin/spin-settings?saved=1");
}

export async function saveSpinOutcome(formData: FormData) {
  const actor = await requirePermission("spin:configure");
  const parsed = outcomeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Please check the outcome fields.");
  const id = String(formData.get("id") || "");
  const active = formData.get("active") === "on";
  await db.$transaction(async (tx) => {
    const outcome = id
      ? await tx.spinOutcome.update({ where: { id }, data: { ...parsed.data, active } })
      : await tx.spinOutcome.create({ data: { ...parsed.data, active: true, sortOrder: await tx.spinOutcome.count() } });
    await tx.auditLog.create({ data: { userId: actor.id, action: id ? "update" : "create", target: `spin-outcome:${outcome.id}`, metadata: { ...parsed.data, active: outcome.active } } });
  });
  revalidatePath("/admin/spin-settings");
  redirect("/admin/spin-settings?saved=1");
}

export async function deleteSpinOutcome(formData: FormData) {
  const actor = await requirePermission("spin:configure");
  const id = String(formData.get("id") || "");
  if (!id) throw new Error("Outcome id is required.");
  await db.$transaction(async (tx) => {
    await tx.spinOutcome.delete({ where: { id } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "delete", target: `spin-outcome:${id}` } });
  });
  revalidatePath("/admin/spin-settings");
  redirect("/admin/spin-settings?deleted=1");
}
