"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/server/db";
import { requirePermission } from "@/server/authz";

const schema = z.object({ id: z.string().cuid(), status: z.enum(["RESOLVED", "DISMISSED", "OPEN"]) });

export async function resolveReport(formData: FormData) {
  const actor = await requirePermission("reports:moderate");
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Invalid report update.");
  await db.$transaction(async (tx) => {
    const open = parsed.data.status === "OPEN";
    await tx.report.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status, resolvedById: open ? null : actor.id, resolvedAt: open ? null : new Date() } });
    await tx.auditLog.create({ data: { userId: actor.id, action: "report_update", target: `report:${parsed.data.id}`, metadata: { status: parsed.data.status } } });
  });
  revalidatePath("/admin/reports");
  redirect("/admin/reports?saved=1");
}
