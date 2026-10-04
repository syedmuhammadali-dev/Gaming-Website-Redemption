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
  status: z.enum(["ACTIVE", "DISABLED"]),
  verificationStatus: z.enum(["UNVERIFIED", "VERIFIED"]),
});

const httpsUrl = z.string().trim().max(500).url().refine((value) => value.startsWith("https://"), "Only https:// URLs are allowed.");
const optionalHttpsUrl = httpsUrl.optional().or(z.literal(""));

export const articleSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: slugSchema,
  excerpt: z.string().trim().max(400).optional().or(z.literal("")),
  content: z.string().trim().min(20).max(100000),
  categoryId: z.string().cuid().optional().or(z.literal("")),
  gameId: z.string().cuid().optional().or(z.literal("")),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  publishAt: z.coerce.date().optional().or(z.literal("")),
  featured: z.string().optional(),
  tags: z.string().trim().max(300).optional().or(z.literal("")),
  seoTitle: z.string().trim().max(70).optional().or(z.literal("")),
  metaDescription: z.string().trim().max(170).optional().or(z.literal("")),
  canonicalUrl: optionalHttpsUrl,
  ogImageUrl: optionalHttpsUrl,
  featuredImage: optionalHttpsUrl,
});

export const eventSchema = z.object({
  gameId: z.string().cuid().optional().or(z.literal("")),
  title: z.string().trim().min(3).max(160),
  slug: slugSchema,
  description: z.string().trim().min(10).max(10000),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional().or(z.literal("")),
  status: z.enum(["DRAFT", "PUBLISHED"]),
});

export const giveawaySchema = z.object({
  gameId: z.string().cuid().optional().or(z.literal("")),
  title: z.string().trim().min(3).max(160),
  slug: slugSchema,
  description: z.string().trim().min(10).max(10000),
  rewardType: z.string().trim().min(2).max(120),
  rewardAmount: z.string().trim().max(160).optional().or(z.literal("")),
  winnerCount: z.coerce.number().int().min(1).max(1000),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  eligibility: z.string().trim().min(10).max(5000),
  rules: z.string().trim().min(10).max(10000),
  status: z.enum(["DRAFT", "UPCOMING", "ACTIVE"]),
});
