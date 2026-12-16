import type { MetadataRoute } from "next";
import { CURATED_DESTINATIONS, SITE_CONFIG } from "@/lib/config";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_CONFIG.siteUrl;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/hotels`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/planner`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/prive`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/charters`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/guides`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/affiliate-disclosure`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const cityRoutes: MetadataRoute.Sitemap = CURATED_DESTINATIONS.map((d) => ({
    url: `${base}/hotels/${d.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  try {
    const [hotels, guides] = await Promise.all([
      prisma.hotel.findMany({
        select: { slug: true, updatedAt: true },
      }),
      prisma.destinationGuide.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    const hotelRoutes: MetadataRoute.Sitemap = hotels.map((h) => ({
      url: `${base}/hotel/${h.slug}`,
      lastModified: h.updatedAt,
      changeFrequency: "daily",
      priority: 0.75,
    }));

    const guideRoutes: MetadataRoute.Sitemap = guides.map((g) => ({
      url: `${base}/guides/${g.slug}`,
      lastModified: g.updatedAt,
      changeFrequency: "weekly",
      priority: 0.75,
    }));

    return [...staticRoutes, ...cityRoutes, ...hotelRoutes, ...guideRoutes];
  } catch (err) {
    console.error("Sitemap DB fetch fallback:", err);
    return [...staticRoutes, ...cityRoutes];
  }
}
