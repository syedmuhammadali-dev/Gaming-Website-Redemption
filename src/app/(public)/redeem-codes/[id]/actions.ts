"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/server/db";
import { getActor } from "@/server/authz";
import { consumeRateLimit } from "@/server/rate-limit";

const schema = z.object({
  codeId: z.string().cuid(),
  reason: z.enum(["Code does not work", "Code has expired", "Information is incorrect", "Other"]),
  details: z.string().trim().max(500).optional(),
});

export async function reportCode(formData: FormData) {
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? "unknown").trim();
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Please choose a reason for the report.");
  const { codeId, reason, details } = parsed.data;
  if (!(await consumeRateLimit(`report:${ip}`, 5, 3600))) redirect(`/redeem-codes/${codeId}?report=rate`);
  const actor = await getActor();
  if (await db.redeemCode.findUnique({ where: { id: codeId }, select: { id: true } })) {
    await db.report.create({ data: { reporterId: actor?.id ?? null, targetType: "REDEEM_CODE", targetId: codeId, reason, details: details || null } });
  }
  redirect(`/redeem-codes/${codeId}?report=sent`);
}
