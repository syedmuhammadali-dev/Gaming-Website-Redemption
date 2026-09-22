"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { canManageContent } from "@/lib/permissions";
import { db } from "@/server/db";
import { eventSchema } from "@/lib/validation";

export async function createEvent(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id || !canManageContent(session.user.role)) throw new Error("You are not authorized to create events.");
  const parsed = eventSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Please check the event fields and try again.");
  const data = parsed.data;
  if (data.endDate instanceof Date && data.endDate < data.startDate) throw new Error("End date must be after the start date.");
  const event = await db.$transaction(async (tx) => {
    const created = await tx.gameEvent.create({ data: { gameId: data.gameId || null, title: data.title, slug: data.slug, description: data.description, startDate: data.startDate, endDate: data.endDate || null, status: data.status } });
    await tx.auditLog.create({ data: { userId: session.user.id, action: data.status === "PUBLISHED" ? "publish" : "create", target: `event:${created.id}`, metadata: { slug: created.slug } } });
    return created;
  });
  revalidatePath("/admin/events"); revalidatePath("/gaming-events"); revalidatePath(`/gaming-events/${event.slug}`);
  redirect(`/admin/events?created=${encodeURIComponent(event.slug)}`);
}
