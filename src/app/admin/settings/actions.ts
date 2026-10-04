"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/server/db";
import { requirePermission } from "@/server/authz";

const httpsUrl = z.string().trim().max(500).url().refine((value) => value.startsWith("https://"), "Only https:// URLs are allowed.");
const schema = z.object({
  contact_email: z.string().trim().email().max(254).optional().or(z.literal("")),
  site_tagline: z.string().trim().max(160).optional().or(z.literal("")),
  adsense_enabled: z.string().optional(),
  seo_default_title: z.string().trim().max(70).optional().or(z.literal("")),
  seo_default_description: z.string().trim().max(170).optional().or(z.literal("")),
  seo_default_og_image: httpsUrl.optional().or(z.literal("")),
});

export async function saveSettings(formData: FormData) {
  const actor = await requirePermission("settings:manage");
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`/admin/settings?error=${encodeURIComponent(parsed.error.issues[0]?.path.join(".") ?? "form")}`);
  const values: Record<string, string> = { ...parsed.data, adsense_enabled: parsed.data.adsense_enabled === "on" ? "true" : "false" } as Record<string, string>;
  await db.$transaction(async (tx) => {
    for (const [key, value] of Object.entries(values)) {
      await tx.siteSetting.upsert({ where: { key }, create: { key, value: value ?? "" }, update: { value: value ?? "" } });
    }
    await tx.auditLog.create({ data: { userId: actor.id, action: "settings_change", target: "site-settings", metadata: { keys: Object.keys(values), adsense_enabled: values.adsense_enabled } } });
  });
  revalidateTag("site-settings", { expire: 0 });
  revalidatePath("/", "layout");
  redirect("/admin/settings?saved=1");
}
