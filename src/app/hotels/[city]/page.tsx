import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, Compass, MapPin } from "lucide-react";
import { HotelFilters } from "@/components/HotelFilters";
import { SafeImage } from "@/components/SafeImage";
import {
  CURATED_DESTINATIONS,
  resolveDestinationMeta,
  SITE_CONFIG,
} from "@/lib/config";
import { formatInr, titleCase } from "@/lib/format";
import { getPublishedGuides } from "@/lib/guides";
import { searchHotels } from "@/lib/hotels";
import { propertyTypeEnum } from "@/lib/validation";
import type { PropertyTypeValue } from "@/lib/types";

export const dynamic = "force-dynamic";

type RawSearchParams = Record<string, string | string[] | undefined>;

function firstStr(val: string | string[] | undefined): string {
  return Array.isArray(val) ? (val[0] ?? "") : (val ?? "");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const meta = resolveDestinationMeta(city);
  const displayCity = meta?.city ?? titleCase(decodeURIComponent(city));
  const title = `Best Hotels in ${displayCity} — Compare INR Prices`;
  const description = `Compare ${displayCity} hotel, resort, villa, and heritage stay rates across Agoda, Booking.com, Trip.com, and MakeMyTrip Partner in INR. ${meta?.tagline ?? ""}`;

  return {
    title,
    description,
    alternates: { canonical: `/hotels/${meta?.slug ?? city.toLowerCase()}` },
    openGraph: {
      title: `${title} | ${SITE_CONFIG.name}`,
      description,
      url: `${SITE_CONFIG.siteUrl}/hotels/${meta?.slug ?? city.toLowerCase()}`,
      images: meta ? [{ url: meta.image, alt: `Hotels in ${displayCity}` }] : undefined,
    },
  };
}

export default async function CityHotelsPage({
  params,
  searchParams,
}: {
  params: Promise<{ city: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { city: cityParam } = await params;
  const sp = await searchParams;
  const meta = resolveDestinationMeta(cityParam);
  const displayCity = meta?.city ?? titleCase(decodeURIComponent(cityParam));
  const slug = meta?.slug ?? cityParam.toLowerCase();

  const q = firstStr(sp.q).trim();
  const minPriceStr = firstStr(sp.minPrice).trim();
  const maxPriceStr = firstStr(sp.maxPrice).trim();
  const stars = firstStr(sp.stars)
    .split(",")
    .map((n) => Number.parseInt(n, 10))
    .filter((n) => n >= 1 && n <= 5);
  const minRatingStr = firstStr(sp.minRating).trim();
  const propertyTypes = firstStr(sp.propertyType)
    .split(",")
    .map((t) => t.trim().toUpperCase())
    .filter((t): t is PropertyTypeValue => propertyTypeEnum.safeParse(t).success);
  const amenities = firstStr(sp.amenity)
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);
  const sortRaw = firstStr(sp.sort).trim();
  const sort =
    sortRaw === "price_asc" ||
    sortRaw === "price_desc" ||
    sortRaw === "rating_desc"
      ? sortRaw
      : "recommended";

  const [result, cityGuides] = await Promise.all([
    searchHotels({
      city: displayCity,
      q: q || undefined,
      minPrice: minPriceStr ? Number.parseInt(minPriceStr, 10) : undefined,
      maxPrice: maxPriceStr ? Number.parseInt(maxPriceStr, 10) : undefined,
      stars: stars.length > 0 ? stars : undefined,
      minRating: minRatingStr ? Number.parseFloat(minRatingStr) : undefined,
      propertyType: propertyTypes.length > 0 ? propertyTypes : undefined,
      amenity: amenities.length > 0 ? amenities : undefined,
      sort,
    }),
    getPublishedGuides({ city: displayCity, limit: 2 }),
  ]);

  return (
    <div>
      {/* City Banner */}
      <section className="relative h-64 w-full overflow-hidden sm:h-72">
        <SafeImage
          src={meta?.image ?? "/images/hero-udaipur.jpg"}
          alt={`${displayCity} stays and hotels`}
          priority
          sizes="100vw"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-forest-deep/85 via-forest-deep/60 to-forest-deep/35"
        />
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-8 text-white sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-2 text-xs text-white/75">
            <Link href="/" className="hover:text-white">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/hotels" className="hover:text-white">
              Hotels
            </Link>{" "}
            / <span className="text-gold-light">{displayCity}</span>
          </nav>
          <h1 className="font-serif text-3xl font-semibold sm:text-5xl">
            Hotels &amp; Stays in {displayCity}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/85 sm:text-base">
            {meta?.tagline ??
              `Compare multi-OTA nightly prices in ${displayCity} with transparent INR savings.`}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-white/85">
            {meta && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-gold-light" />
                Best time: {meta.bestTime}
              </span>
            )}
            {result.hotels.length > 0 && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <MapPin className="h-3.5 w-3.5 text-gold-light" />
                Starting from {formatInr(result.priceBounds.min)}/night
              </span>
            )}
            <Link
              href={`/planner?destination=${encodeURIComponent(displayCity)}`}
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 font-semibold text-gold-light backdrop-blur-sm hover:bg-white/25"
            >
              <Compass className="h-3.5 w-3.5" />
              Plan a {displayCity} budget trip
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {meta && (
          <div className="mb-6 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-ink-muted uppercase">
              Popular areas:
            </span>
            {meta.popularAreas.map((area) => (
              <span
                key={area}
                className="rounded-full border border-border-warm bg-white px-3 py-1 font-medium text-ink-secondary"
              >
                {area}
              </span>
            ))}
          </div>
        )}

        <HotelFilters
          initialHotels={result.hotels}
          initialTotal={result.total}
          initialFilters={{
            q,
            city: displayCity,
            minPrice: minPriceStr,
            maxPrice: maxPriceStr,
            stars,
            minRating: minRatingStr,
            propertyType: propertyTypes,
            amenity: amenities,
            sort,
          }}
          lockedCity={displayCity}
          basePath={`/hotels/${slug}`}
        />

        {cityGuides.length > 0 && (
          <section className="mt-14 rounded-3xl border border-border-warm bg-white p-6 sm:p-8">
            <p className="text-xs font-semibold tracking-[0.14em] text-terracotta uppercase">
              Local Travel Guide
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
              Before you book {displayCity}
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              {cityGuides.map((g) => (
                <Link
                  key={g.id}
                  href={`/guides/${g.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-border-warm bg-canvas p-5 transition-colors hover:border-forest"
                >
                  <div>
                    <span className="text-xs font-semibold text-forest">
                      {g.category} · {g.readTimeMinutes} min read
                    </span>
                    <h3 className="mt-1 font-serif text-lg font-semibold text-ink group-hover:text-forest">
                      {g.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-ink-secondary">
                      {g.excerpt}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-forest">
                    Read full guide <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Other Destinations */}
        <section className="mt-12 border-t border-border-warm pt-8">
          <h2 className="font-serif text-lg font-semibold text-ink">
            Explore other destinations
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {CURATED_DESTINATIONS.filter(
              (d) => d.city.toLowerCase() !== displayCity.toLowerCase()
            ).map((d) => (
              <Link
                key={d.slug}
                href={`/hotels/${d.slug}`}
                className="rounded-full border border-border-warm bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-secondary hover:border-forest hover:text-forest"
              >
                {d.city}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
