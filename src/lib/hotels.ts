import type { Hotel, PartnerPrice, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { CURATED_DESTINATIONS, resolveDestinationMeta } from "@/lib/config";
import {
  fetchTravelpayoutsCityRates,
  readApiCache,
  writeApiCache,
  type TravelpayoutsCityRate,
} from "@/lib/travelpayouts";
import type {
  HotelDTO,
  HotelSearchParams,
  PartnerPriceDTO,
  RoomOption,
  TrendingDestinationDTO,
} from "@/lib/types";

type HotelWithRelations = Hotel & { partnerPrices: PartnerPrice[] };

function toStringArray(value: Prisma.JsonValue): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((v) => String(v)).filter((s) => s.trim().length > 0);
}

function toRoomOptions(value: Prisma.JsonValue): RoomOption[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (v): v is Prisma.JsonObject =>
        Boolean(v) && typeof v === "object" && !Array.isArray(v)
    )
    .map((r) => ({
      name: String(r.name ?? "Deluxe Room"),
      occupancy: String(r.occupancy ?? "2 Adults"),
      bedInfo: String(r.bedInfo ?? "1 King Bed"),
      mealPlan: String(r.mealPlan ?? "Breakfast Included"),
      sizeSqFt:
        typeof r.sizeSqFt === "number" ? r.sizeSqFt : undefined,
      basePriceInr: Math.max(0, Math.round(Number(r.basePriceInr ?? 0))),
      perks: Array.isArray(r.perks) ? r.perks.map(String) : undefined,
    }));
}

export function serializeHotel(
  hotel: HotelWithRelations,
  liveRates: TravelpayoutsCityRate[] = []
): HotelDTO {
  const sortedPrices = [...hotel.partnerPrices].sort(
    (a, b) => a.priceInr - b.priceInr
  );
  const lowestPriceInr = sortedPrices[0]?.priceInr ?? 0;
  const highestPriceInr =
    sortedPrices[sortedPrices.length - 1]?.priceInr ?? lowestPriceInr;

  const partnerPrices: PartnerPriceDTO[] = sortedPrices.map((p, idx) => ({
    id: p.id,
    hotelId: p.hotelId,
    partnerName: p.partnerName,
    roomName: p.roomName,
    priceInr: p.priceInr,
    taxesIncluded: p.taxesIncluded,
    freeCancellation: p.freeCancellation,
    breakfastIncluded: p.breakfastIncluded,
    deepLinkUrl: p.deepLinkUrl,
    updatedAt: p.updatedAt.toISOString(),
    isLowest: idx === 0 && p.priceInr === lowestPriceInr,
  }));

  const matchedLive = liveRates.find(
    (r) =>
      r.hotelName.toLowerCase().includes(hotel.name.toLowerCase()) ||
      hotel.name.toLowerCase().includes(r.hotelName.toLowerCase())
  );

  return {
    id: hotel.id,
    slug: hotel.slug,
    name: hotel.name,
    city: hotel.city,
    stateOrRegion: hotel.stateOrRegion,
    country: hotel.country,
    starRating: hotel.starRating,
    guestRating: hotel.guestRating,
    reviewCount: hotel.reviewCount,
    propertyType: hotel.propertyType,
    shortDescription: hotel.shortDescription,
    description: hotel.description,
    address: hotel.address,
    latitude: hotel.latitude,
    longitude: hotel.longitude,
    amenities: toStringArray(hotel.amenities),
    highlights: toStringArray(hotel.highlights),
    roomOptions: toRoomOptions(hotel.roomOptions),
    images: toStringArray(hotel.images),
    featured: hotel.featured,
    lowestPriceInr,
    highestPriceInr,
    savingsInr: Math.max(0, highestPriceInr - lowestPriceInr),
    lowestPartnerName: sortedPrices[0]?.partnerName ?? null,
    partnerPrices,
    liveRateHint: matchedLive
      ? {
          source: "Travelpayouts",
          avgPriceInr: matchedLive.priceAvgInr,
          cachedAt: matchedLive.cachedAt,
        }
      : null,
  };
}

export interface HotelSearchResult {
  hotels: HotelDTO[];
  total: number;
  dataSource: "database" | "database+travelpayouts" | "cache";
  priceBounds: { min: number; max: number };
}

export async function searchHotels(
  params: HotelSearchParams,
  options: { useCache?: boolean } = {}
): Promise<HotelSearchResult> {
  const normalizedCity = params.city?.trim() || "";
  const resolvedMeta = normalizedCity
    ? resolveDestinationMeta(normalizedCity)
    : undefined;
  const effectiveCity = resolvedMeta ? resolvedMeta.city : normalizedCity;

  const cacheKey = `search:v1:${JSON.stringify({
    q: params.q?.toLowerCase() ?? "",
    city: effectiveCity.toLowerCase(),
    minPrice: params.minPrice ?? null,
    maxPrice: params.maxPrice ?? null,
    stars: params.stars?.slice().sort() ?? [],
    minRating: params.minRating ?? null,
    propertyType: params.propertyType?.slice().sort() ?? [],
    amenity: params.amenity?.slice().sort() ?? [],
    sort: params.sort ?? "recommended",
    featured: params.featured ?? null,
    limit: params.limit ?? null,
  })}`;

  if (options.useCache) {
    const cached = await readApiCache<HotelSearchResult>(cacheKey);
    if (cached && Array.isArray(cached.hotels)) {
      return { ...cached, dataSource: "cache" };
    }
  }

  const where: Prisma.HotelWhereInput = {};
  const andClauses: Prisma.HotelWhereInput[] = [];

  if (effectiveCity) {
    andClauses.push({
      OR: [
        { city: { equals: effectiveCity, mode: "insensitive" } },
        { city: { contains: effectiveCity, mode: "insensitive" } },
        { stateOrRegion: { contains: effectiveCity, mode: "insensitive" } },
        { country: { contains: effectiveCity, mode: "insensitive" } },
      ],
    });
  }

  if (params.q && params.q.trim()) {
    const q = params.q.trim();
    const qMeta = resolveDestinationMeta(q);
    const orList: Prisma.HotelWhereInput[] = [
      { name: { contains: q, mode: "insensitive" } },
      { city: { contains: q, mode: "insensitive" } },
      { stateOrRegion: { contains: q, mode: "insensitive" } },
      { country: { contains: q, mode: "insensitive" } },
      { address: { contains: q, mode: "insensitive" } },
      { shortDescription: { contains: q, mode: "insensitive" } },
    ];
    if (qMeta) {
      orList.push({ city: { equals: qMeta.city, mode: "insensitive" } });
    }
    andClauses.push({ OR: orList });
  }

  if (params.stars && params.stars.length > 0) {
    andClauses.push({ starRating: { in: params.stars } });
  }

  if (typeof params.minRating === "number" && params.minRating > 0) {
    andClauses.push({ guestRating: { gte: params.minRating } });
  }

  if (params.propertyType && params.propertyType.length > 0) {
    andClauses.push({ propertyType: { in: params.propertyType } });
  }

  if (typeof params.featured === "boolean") {
    andClauses.push({ featured: params.featured });
  }

  if (andClauses.length > 0) {
    where.AND = andClauses;
  }

  const [rows, tpResult] = await Promise.all([
    prisma.hotel.findMany({
      where,
      include: {
        partnerPrices: {
          orderBy: { priceInr: "asc" },
        },
      },
      orderBy: [{ featured: "desc" }, { guestRating: "desc" }],
    }),
    effectiveCity
      ? fetchTravelpayoutsCityRates({
          city: effectiveCity,
          checkIn: params.checkIn,
          checkOut: params.checkOut,
        })
      : Promise.resolve({ rates: [], source: "database_only" as const }),
  ]);

  const serializedAll = rows.map((h) => serializeHotel(h, tpResult.rates));

  const allPositivePrices = serializedAll
    .map((h) => h.lowestPriceInr)
    .filter((p) => p > 0);
  const priceBounds = {
    min: allPositivePrices.length > 0 ? Math.min(...allPositivePrices) : 2000,
    max: allPositivePrices.length > 0 ? Math.max(...allPositivePrices) : 35000,
  };

  let filtered = serializedAll.filter((hotel) => {
    if (
      typeof params.minPrice === "number" &&
      params.minPrice > 0 &&
      hotel.lowestPriceInr < params.minPrice
    ) {
      return false;
    }
    if (
      typeof params.maxPrice === "number" &&
      params.maxPrice > 0 &&
      hotel.lowestPriceInr > params.maxPrice
    ) {
      return false;
    }
    if (params.amenity && params.amenity.length > 0) {
      const lowerAmenities = hotel.amenities.map((a) => a.toLowerCase());
      const matchesAll = params.amenity.every((req) =>
        lowerAmenities.some((a) => a.includes(req.toLowerCase()))
      );
      if (!matchesAll) return false;
    }
    return true;
  });

  const sort = params.sort ?? "recommended";
  filtered = [...filtered].sort((a, b) => {
    if (sort === "price_asc") {
      const pa = a.lowestPriceInr || Number.MAX_SAFE_INTEGER;
      const pb = b.lowestPriceInr || Number.MAX_SAFE_INTEGER;
      return pa - pb || b.guestRating - a.guestRating;
    }
    if (sort === "price_desc") {
      return b.lowestPriceInr - a.lowestPriceInr || b.guestRating - a.guestRating;
    }
    if (sort === "rating_desc") {
      return b.guestRating - a.guestRating || b.reviewCount - a.reviewCount;
    }
    // Recommended: featured first, then weighted rating & savings
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    const scoreA = a.guestRating * 10 + Math.min(a.reviewCount / 200, 3);
    const scoreB = b.guestRating * 10 + Math.min(b.reviewCount / 200, 3);
    return scoreB - scoreA;
  });

  const total = filtered.length;
  if (params.limit && params.limit > 0) {
    filtered = filtered.slice(0, params.limit);
  }

  const result: HotelSearchResult = {
    hotels: filtered,
    total,
    dataSource:
      tpResult.rates.length > 0 ? "database+travelpayouts" : "database",
    priceBounds,
  };

  if (options.useCache) {
    // Short 2-minute cache so admin deal updates reflect quickly (also invalidated on write).
    await writeApiCache(cacheKey, "jetyatri_search", result, 120_000);
  }

  return result;
}

export async function invalidateHotelSearchCache(): Promise<void> {
  try {
    await prisma.apiCache.deleteMany({
      where: { provider: "jetyatri_search" },
    });
  } catch (err) {
    console.warn("Failed to invalidate search cache:", err);
  }
}

export async function getHotelBySlug(slug: string): Promise<HotelDTO | null> {
  const hotel = await prisma.hotel.findUnique({
    where: { slug },
    include: {
      partnerPrices: {
        orderBy: { priceInr: "asc" },
      },
    },
  });
  if (!hotel) return null;
  const tp = await fetchTravelpayoutsCityRates({ city: hotel.city });
  return serializeHotel(hotel, tp.rates);
}

export async function getSimilarHotels(
  hotel: HotelDTO,
  limit = 3
): Promise<HotelDTO[]> {
  const rows = await prisma.hotel.findMany({
    where: {
      slug: { not: hotel.slug },
      OR: [
        { city: { equals: hotel.city, mode: "insensitive" } },
        { propertyType: hotel.propertyType },
        { country: hotel.country },
      ],
    },
    include: {
      partnerPrices: { orderBy: { priceInr: "asc" } },
    },
    take: 10,
  });

  const serialized = rows.map((r) => serializeHotel(r));
  return serialized
    .sort((a, b) => {
      const sameCityA = a.city.toLowerCase() === hotel.city.toLowerCase() ? 2 : 0;
      const sameCityB = b.city.toLowerCase() === hotel.city.toLowerCase() ? 2 : 0;
      const sameTypeA = a.propertyType === hotel.propertyType ? 1 : 0;
      const sameTypeB = b.propertyType === hotel.propertyType ? 1 : 0;
      return sameCityB + sameTypeB - (sameCityA + sameTypeA) || b.guestRating - a.guestRating;
    })
    .slice(0, limit);
}

export async function getTrendingDestinations(): Promise<
  TrendingDestinationDTO[]
> {
  const hotels = await prisma.hotel.findMany({
    select: {
      city: true,
      partnerPrices: {
        select: { priceInr: true },
        orderBy: { priceInr: "asc" },
        take: 1,
      },
    },
  });

  const stats = new Map<string, { min: number; count: number }>();
  for (const h of hotels) {
    const key = h.city.toLowerCase();
    const lowest = h.partnerPrices[0]?.priceInr ?? 0;
    const prev = stats.get(key);
    if (!prev) {
      stats.set(key, { min: lowest, count: 1 });
    } else {
      stats.set(key, {
        min:
          lowest > 0 && (prev.min === 0 || lowest < prev.min)
            ? lowest
            : prev.min,
        count: prev.count + 1,
      });
    }
  }

  return CURATED_DESTINATIONS.map((dest) => {
    const st = stats.get(dest.city.toLowerCase());
    return {
      slug: dest.slug,
      city: dest.city,
      stateOrRegion: dest.stateOrRegion,
      country: dest.country,
      tagline: dest.tagline,
      bestTime: dest.bestTime,
      image: dest.image,
      startingPriceInr: st?.min || 4500,
      hotelCount: st?.count || 0,
    };
  });
}
