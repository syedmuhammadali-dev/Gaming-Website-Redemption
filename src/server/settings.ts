import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "@/server/db";

export const settingKeys = ["contact_email", "site_tagline", "adsense_enabled", "seo_default_title", "seo_default_description", "seo_default_og_image"] as const;
export type SettingKey = (typeof settingKeys)[number];
export type SiteSettings = Record<SettingKey, string>;

const defaults: SiteSettings = {
  contact_email: "",
  site_tagline: "Verified gaming updates, redeem-code information, guides, and events for players.",
  adsense_enabled: "false",
  seo_default_title: "Gaming Rewards Hub",
  seo_default_description: "Verified gaming updates, redeem-code information, guides, and events for players.",
  seo_default_og_image: "",
};

/** Cached for five minutes and invalidated by the settings tag whenever an admin saves. */
export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    if (!process.env.DATABASE_URL) return defaults;
    try {
      const rows = await db.siteSetting.findMany({ where: { key: { in: [...settingKeys] } } });
      const merged = { ...defaults };
      for (const row of rows) if (row.value !== "") merged[row.key as SettingKey] = row.value;
      return merged;
    } catch (error) {
      console.error("[settings] could not load site settings", error);
      return defaults;
    }
  },
  ["site-settings"],
  { revalidate: 300, tags: ["site-settings"] },
);
