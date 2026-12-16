import type { DestinationGuide, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { GuideDTO, GuideStructuredData } from "@/lib/types";

function parseGuideSections(
  value: Prisma.JsonValue,
  fallbackMarkdown: string
): GuideStructuredData {
  const defaultData: GuideStructuredData = {
    bestTimeToVisit: "October – March",
    idealDuration: "3 – 4 Days",
    dailyBudgetRange: "₹4,500 – ₹15,000 / day",
    gettingThere:
      "Well connected via domestic airports, rail networks, and private highway transfers.",
    sections: [
      {
        heading: "Overview & Planning Notes",
        body: fallbackMarkdown,
      },
    ],
    sampleItinerary: [],
    budgetTips: [
      "Compare partner rates across Agoda, Booking.com, Trip.com, and MakeMyTrip before locking non-refundable rooms.",
      "Travel Tuesday through Thursday to save 15–25% on boutique and heritage stays.",
    ],
  };

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return defaultData;
  }

  const obj = value as Record<string, unknown>;
  return {
    bestTimeToVisit:
      typeof obj.bestTimeToVisit === "string" && obj.bestTimeToVisit
        ? obj.bestTimeToVisit
        : defaultData.bestTimeToVisit,
    idealDuration:
      typeof obj.idealDuration === "string" && obj.idealDuration
        ? obj.idealDuration
        : defaultData.idealDuration,
    dailyBudgetRange:
      typeof obj.dailyBudgetRange === "string" && obj.dailyBudgetRange
        ? obj.dailyBudgetRange
        : defaultData.dailyBudgetRange,
    gettingThere:
      typeof obj.gettingThere === "string" && obj.gettingThere
        ? obj.gettingThere
        : defaultData.gettingThere,
    sections: Array.isArray(obj.sections)
      ? obj.sections
          .filter(
            (s): s is Record<string, unknown> =>
              Boolean(s) && typeof s === "object"
          )
          .map((s) => ({
            heading: String(s.heading ?? "Travel Notes"),
            body: String(s.body ?? ""),
            tips: Array.isArray(s.tips) ? s.tips.map(String) : undefined,
          }))
      : defaultData.sections,
    sampleItinerary: Array.isArray(obj.sampleItinerary)
      ? obj.sampleItinerary
          .filter(
            (d): d is Record<string, unknown> =>
              Boolean(d) && typeof d === "object"
          )
          .map((d, idx) => ({
            day: Number(d.day ?? idx + 1),
            title: String(d.title ?? `Day ${idx + 1}`),
            summary: String(d.summary ?? ""),
            estimatedSpendInr: Math.max(
              0,
              Math.round(Number(d.estimatedSpendInr ?? 4500))
            ),
          }))
      : [],
    budgetTips: Array.isArray(obj.budgetTips)
      ? obj.budgetTips.map(String)
      : defaultData.budgetTips,
  };
}

export function serializeGuide(guide: DestinationGuide): GuideDTO {
  return {
    id: guide.id,
    slug: guide.slug,
    title: guide.title,
    city: guide.city,
    country: guide.country,
    category: guide.category,
    readTimeMinutes: guide.readTimeMinutes,
    coverImage: guide.coverImage,
    excerpt: guide.excerpt,
    contentMarkdown: guide.contentMarkdown,
    sections: parseGuideSections(guide.sections, guide.contentMarkdown),
    metaTitle: guide.metaTitle,
    metaDescription: guide.metaDescription,
    published: guide.published,
    createdAt: guide.createdAt.toISOString(),
    updatedAt: guide.updatedAt.toISOString(),
  };
}

export async function getPublishedGuides(options?: {
  limit?: number;
  category?: string;
  city?: string;
}): Promise<GuideDTO[]> {
  const where: Prisma.DestinationGuideWhereInput = { published: true };
  if (options?.category && options.category !== "All") {
    where.category = { equals: options.category, mode: "insensitive" };
  }
  if (options?.city) {
    where.city = { equals: options.city, mode: "insensitive" };
  }

  const rows = await prisma.destinationGuide.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: options?.limit,
  });

  return rows.map(serializeGuide);
}

export async function getGuideBySlug(slug: string): Promise<GuideDTO | null> {
  const row = await prisma.destinationGuide.findUnique({
    where: { slug },
  });
  if (!row || !row.published) return null;
  return serializeGuide(row);
}
