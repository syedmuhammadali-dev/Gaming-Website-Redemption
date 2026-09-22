import { Prisma } from "@prisma/client";
import { db } from "@/server/db";

export async function consumeRateLimit(key: string, limit: number, windowSeconds: number) {
  const now = new Date();
  try {
    return await db.$transaction(async (tx) => {
      const current = await tx.rateLimitBucket.findUnique({ where: { key } });
      if (!current || now.getTime() - current.windowStart.getTime() >= windowSeconds * 1000) {
        await tx.rateLimitBucket.upsert({ where: { key }, create: { key, count: 1, windowStart: now }, update: { count: 1, windowStart: now } });
        return true;
      }
      if (current.count >= limit) return false;
      await tx.rateLimitBucket.update({ where: { key }, data: { count: { increment: 1 } } });
      return true;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") return false;
    throw error;
  }
}
