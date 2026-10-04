"use server";

import { Prisma } from "@prisma/client";
import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getActor } from "@/server/authz";
import { db } from "@/server/db";
import { consumeRateLimit } from "@/server/rate-limit";

const outcomes = [{ label: "10 points", points: 10 }, { label: "25 points", points: 25 }, { label: "50 points", points: 50 }, { label: "100 points", points: 100 }, { label: "Try again", points: 0 }];

export async function spinNow() {
  const actor = await getActor();
  if (!actor) redirect("/login");
  if (!(await consumeRateLimit(`spin:${actor.id}`, 10, 60))) redirect("/spin-and-win?error=rate");
  try {
    const spin = await db.$transaction(async (tx) => {
      const config = await tx.spinConfig.findFirst({ orderBy: { updatedAt: "desc" } });
      const dailyLimit = config?.dailySpinLimit ?? 1;
      const cooldownSeconds = config?.cooldownSeconds ?? 86400;
      if (config && !config.enabled) throw new Error("Spins are temporarily unavailable.");
      const latest = await tx.spin.findFirst({ where: { userId: actor.id }, orderBy: { createdAt: "desc" } });
      if (latest && Date.now() - latest.createdAt.getTime() < cooldownSeconds * 1000) throw new Error("Your next spin is not available yet.");
      const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);
      const spinsToday = await tx.spin.count({ where: { userId: actor.id, createdAt: { gte: dayStart } } });
      if (spinsToday >= dailyLimit) throw new Error("You have reached today's spin limit.");
      const outcome = outcomes[randomInt(outcomes.length)];
      const created = await tx.spin.create({ data: { userId: actor.id, outcome: outcome.label, pointsAwarded: outcome.points } });
      if (outcome.points > 0) {
        await tx.user.update({ where: { id: actor.id }, data: { pointsBalance: { increment: outcome.points } } });
        await tx.pointTransaction.create({ data: { userId: actor.id, amount: outcome.points, type: "SPIN_REWARD", description: `Spin outcome: ${outcome.label}`, referenceId: created.id } });
      }
      return created;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    revalidatePath("/spin-and-win");
    redirect(`/spin-and-win?spinId=${spin.id}`);
  } catch (error) {
    if (error instanceof Error && error.message.includes("NEXT_REDIRECT")) throw error;
    if (error instanceof Error && /spin|limit|unavailable/i.test(error.message)) redirect(`/spin-and-win?error=${encodeURIComponent(error.message)}`);
    throw error;
  }
}
