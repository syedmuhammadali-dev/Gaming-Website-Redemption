"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { consumeRateLimit } from "@/server/rate-limit";
import { db } from "@/server/db";

const emailSchema = z.string().trim().toLowerCase().email().max(254);

export type NewsletterState = { ok: boolean; message: string };

export async function subscribeToNewsletter(_previous: NewsletterState, formData: FormData): Promise<NewsletterState> {
  if (String(formData.get("website") || "").trim()) return { ok: true, message: "Thanks for subscribing." };
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { ok: false, message: "Please enter a valid email address." };
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!(await consumeRateLimit(`newsletter:${forwarded}`, 5, 3600))) return { ok: false, message: "Please try again later." };
  await db.newsletterSubscriber.upsert({
    where: { email: parsed.data },
    create: { email: parsed.data, source: String(formData.get("source") || "footer").slice(0, 40) },
    update: { consentAt: new Date(), unsubscribedAt: null, source: String(formData.get("source") || "footer").slice(0, 40) },
  });
  return { ok: true, message: "You are subscribed. We will send useful gaming updates, not spam." };
}
