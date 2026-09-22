import { z } from "zod";

export const slugSchema = z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const redeemCodeSchema = z.object({
  gameId: z.string().cuid(),
  code: z.string().trim().min(3).max(120),
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(5000),
  region: z.string().trim().max(80).optional(),
  sourceReference: z.string().url().optional().or(z.literal("")),
  expiryDate: z.coerce.date().optional(),
});
