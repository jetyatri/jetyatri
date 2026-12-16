import { prisma } from "@/lib/prisma";
import type { SiteSettingsMap } from "@/lib/types";

export const DEFAULT_SITE_SETTINGS: SiteSettingsMap = {
  ads_enabled: "true",
  ads_home_enabled: "true",
  ads_guides_enabled: "true",
  adsense_publisher_id: "",
  adsense_slot_home: "",
  adsense_slot_guide: "",
  announcement_enabled: "true",
  featured_announcement:
    "Winter & Festive 2026: Compare multi-OTA stays in INR with zero JetYatri markup — or enquire for private charters at jetyatri@gmail.com.",
  charter_response_sla: "Within 45 minutes (24×7 Aviation Desk)",
  support_hours: "Mon – Sun, 8:00 AM – 10:00 PM IST",
};

export async function getSiteSettings(): Promise<SiteSettingsMap> {
  try {
    const rows = await prisma.siteSetting.findMany();
    const merged: SiteSettingsMap = { ...DEFAULT_SITE_SETTINGS };
    for (const row of rows) {
      if (row.key in merged) {
        merged[row.key as keyof SiteSettingsMap] = row.value;
      }
    }
    return merged;
  } catch (err) {
    console.error("Failed to load SiteSetting rows, using defaults:", err);
    return { ...DEFAULT_SITE_SETTINGS };
  }
}
