import type { Metadata } from "next";
import Link from "next/link";
import { HotelFilters } from "@/components/HotelFilters";
import { LiveStays } from "@/components/LiveStays";
import { getStays } from "@/lib/providers/stayapi";
import { LiveHotelWidget } from "@/components/LiveHotelWidget";
import { CURATED_DESTINATIONS, SITE_CONFIG } from "@/lib/config";
import { searchHotels } from "@/lib/hotels";
import { propertyTypeEnum } from "@/lib/validation";
import type { PropertyTypeValue } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare Hotels & Stays in INR",
  description:
    "Search and compare hotel, resort, heritage haveli, villa, and homestay prices across Agoda, Booking.com, Trip.com, and MakeMyTrip Partner in INR.",
  alternates: { canonical: "/hotels" },
  openGraph: {
    title: `Compare Hotels & Stays in INR | ${SITE_CONFIG.name}`,
    description:
      "Side-by-side multi-OTA hotel price comparison across India, Dubai, and Bali.",
    url: `${SITE_CONFIG.siteUrl}/hotels`,
  },
};

type RawSearchParams = Record<string, string | string[] | undefined>;

function firstStr(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? "";
  return val ?? "";
}

export default async function HotelsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;
  const q = firstStr(sp.q).trim();
  const city = firstStr(sp.city).trim();
  const minPriceStr = firstStr(sp.minPrice).trim();
  const maxPriceStr = firstStr(sp.maxPrice).trim();
  const starsStr = firstStr(sp.stars).trim();
  const minRatingStr = firstStr(sp.minRating).trim();
  const propertyTypeStr = firstStr(sp.propertyType).trim();
  const amenityStr = firstStr(sp.amenity).trim();
  const sortRaw = firstStr(sp.sort).trim();
  const checkIn = firstStr(sp.checkIn).trim();
  const checkOut = firstStr(sp.checkOut).trim();
  const guestsNum = Number.parseInt(firstStr(sp.guests) || "2", 10);
  const roomsNum = Number.parseInt(firstStr(sp.rooms) || "1", 10);

  const stars = starsStr
    ? starsStr
        .split(",")
        .map((n) => Number.parseInt(n, 10))
        .filter((n) => n >= 1 && n <= 5)
    : [];

  const propertyTypes = propertyTypeStr
    ? propertyTypeStr
        .split(",")
        .map((t) => t.trim().toUpperCase())
        .filter((t): t is PropertyTypeValue =>
          propertyTypeEnum.safeParse(t).success
        )
    : [];

  const amenities = amenityStr
    ? amenityStr
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean)
    : [];

  const sort =
    sortRaw === "price_asc" ||
    sortRaw === "price_desc" ||
    sortRaw === "rating_desc"
      ? sortRaw
      : "recommended";

  const minPrice = minPriceStr ? Number.parseInt(minPriceStr, 10) : undefined;
  const maxPrice = maxPriceStr ? Number.parseInt(maxPriceStr, 10) : undefined;
  const minRating = minRatingStr ? Number.parseFloat(minRatingStr) : undefined;

  const result = await searchHotels({
    q: q || undefined,
    city: city || undefined,
    minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
    stars: stars.length > 0 ? stars : undefined,
    minRating: Number.isFinite(minRating) ? minRating : undefined,
    propertyType: propertyTypes.length > 0 ? propertyTypes : undefined,
    amenity: amenities.length > 0 ? amenities : undefined,
    sort,
    checkIn: checkIn || undefined,
    checkOut: checkOut || undefined,
    guests: Number.isFinite(guestsNum) ? guestsNum : 2,
    rooms: Number.isFinite(roomsNum) ? roomsNum : 1,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold tracking-[0.16em] text-terracotta uppercase">
          Multi-OTA Metasearch · INR (₹)
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {city || q
            ? `Stays matching “${city || q}”`
            : "Compare Hotels, Villas & Heritage Stays"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
          Compare nightly rates across Agoda, Booking.com, Trip.com, and
          MakeMyTrip Partner with clear cancellation, breakfast, and tax
          indicators.
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {CURATED_DESTINATIONS.map((d) => (
            <Link
              key={d.slug}
              href={`/hotels/${d.slug}`}
              className="rounded-full border border-border-warm bg-white px-3 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-forest hover:text-forest"
            >
              {d.city}
            </Link>
          ))}
        </div>
      </div>

      <LiveHotelWidget />
      <LiveStays stays={await getStays(city || "Goa")} />
      <HotelFilters
        initialHotels={result.hotels}
        initialTotal={result.total}
        initialFilters={{
          q,
          city,
          minPrice: minPriceStr,
          maxPrice: maxPriceStr,
          stars,
          minRating: minRatingStr,
          propertyType: propertyTypes,
          amenity: amenities,
          sort,
          checkIn,
          checkOut,
          guests: Number.isFinite(guestsNum) ? guestsNum : 2,
          rooms: Number.isFinite(roomsNum) ? roomsNum : 1,
        }}
        basePath="/hotels"
      />
    </div>
  );
}
