import { getStays } from "@/lib/providers/stayapi";
import { NextResponse } from "next/server";
import { searchHotels } from "@/lib/hotels";
import { checkRateLimit, rateLimitExceededResponse } from "@/lib/ratelimit";
import { hotelSearchQuerySchema, propertyTypeEnum } from "@/lib/validation";
import type { PropertyTypeValue } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const rl = checkRateLimit(request, "hotels_search", {
    limit: 90,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return rateLimitExceededResponse(rl);
  }

  try {
    const { searchParams } = new URL(request.url);
    const raw: Record<string, string> = {};
    for (const key of [
      "q",
      "city",
      "minPrice",
      "maxPrice",
      "stars",
      "minRating",
      "propertyType",
      "amenity",
      "sort",
      "checkIn",
      "checkOut",
      "guests",
      "rooms",
      "featured",
      "limit",
    ]) {
      const val = searchParams.get(key);
      if (val !== null && val.trim() !== "") {
        raw[key] = val.trim();
      }
    }

    const parsed = hotelSearchQuerySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid search query parameters.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (
      typeof d.minPrice === "number" &&
      typeof d.maxPrice === "number" &&
      d.minPrice > d.maxPrice
    ) {
      return NextResponse.json(
        { ok: false, error: "Minimum price cannot exceed maximum price." },
        { status: 400 }
      );
    }

    const stars = d.stars
      ? d.stars
          .split(",")
          .map((s) => Number.parseInt(s.trim(), 10))
          .filter((n) => Number.isInteger(n) && n >= 1 && n <= 5)
      : undefined;

    const propertyType: PropertyTypeValue[] | undefined = d.propertyType
      ? d.propertyType
          .split(",")
          .map((s) => s.trim().toUpperCase())
          .filter((s): s is PropertyTypeValue =>
            propertyTypeEnum.safeParse(s).success
          )
      : undefined;

    const amenity = d.amenity
      ? d.amenity
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

    const result = await searchHotels(
      {
        q: d.q,
        city: d.city,
        minPrice: d.minPrice,
        maxPrice: d.maxPrice,
        stars: stars && stars.length > 0 ? stars : undefined,
        minRating: d.minRating,
        propertyType:
          propertyType && propertyType.length > 0 ? propertyType : undefined,
        amenity: amenity && amenity.length > 0 ? amenity : undefined,
        sort: d.sort ?? "recommended",
        checkIn: d.checkIn || undefined,
        checkOut: d.checkOut || undefined,
        guests: d.guests,
        rooms: d.rooms,
        featured:
          d.featured === "true"
            ? true
            : d.featured === "false"
              ? false
              : undefined,
        limit: d.limit,
      },
      { useCache: true }
    );

    const liveHotels = await getStays(d.city ?? "");
    return NextResponse.json(
      {
        ok: true, liveHotels,
        ...result,
        query: {
          q: d.q ?? "",
          city: d.city ?? "",
          checkIn: d.checkIn ?? "",
          checkOut: d.checkOut ?? "",
          guests: d.guests ?? 2,
          rooms: d.rooms ?? 1,
          sort: d.sort ?? "recommended",
        },
      },
      {
        headers: {
          "X-RateLimit-Remaining": String(rl.remaining),
        },
      }
    );
  } catch (err) {
    console.error("GET /api/hotels/search error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to search hotels right now." },
      { status: 500 }
    );
  }
}
