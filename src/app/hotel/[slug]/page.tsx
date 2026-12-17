import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BedDouble,
  Check,
  Compass,
  ExternalLink,
  MapPin,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Utensils,
} from "lucide-react";
import clsx from "clsx";
import { CompareLivePrices } from "@/components/CompareLivePrices";
import { DealButton } from "@/components/DealButton";
import { Gallery } from "@/components/Gallery";
import { HotelCard } from "@/components/HotelCard";
import { JsonLd } from "@/components/JsonLd";
import { PARTNER_BADGE_STYLES, SITE_CONFIG } from "@/lib/config";
import {
  formatInr,
  propertyTypeLabel,
  ratingVerdict,
  slugify,
} from "@/lib/format";
import { getHotelBySlug, getSimilarHotels } from "@/lib/hotels";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hotel = await getHotelBySlug(slug);
  if (!hotel) {
    return { title: "Stay Not Found" };
  }
  const priceNote =
    hotel.lowestPriceInr > 0
      ? ` from ${formatInr(hotel.lowestPriceInr)}/night`
      : "";
  return {
    title: `${hotel.name}, ${hotel.city}${priceNote}`,
    description: `${hotel.shortDescription} Compare partner prices in INR on ${SITE_CONFIG.name}.`,
    alternates: { canonical: `/hotel/${hotel.slug}` },
    openGraph: {
      title: `${hotel.name} — ${hotel.city} | ${SITE_CONFIG.name}`,
      description: hotel.shortDescription,
      url: `${SITE_CONFIG.siteUrl}/hotel/${hotel.slug}`,
      images: hotel.images[0] ? [{ url: hotel.images[0], alt: hotel.name }] : undefined,
    },
  };
}

export default async function HotelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hotel = await getHotelBySlug(slug);
  if (!hotel) {
    notFound();
  }

  const similar = await getSimilarHotels(hotel, 3);
  const bestDeal = hotel.partnerPrices[0] ?? null;
  const citySlug = slugify(hotel.city);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${hotel.latitude},${hotel.longitude}`;

  const reviewSubscores = [
    { label: "Cleanliness", score: Math.min(9.9, +(hotel.guestRating + 0.2).toFixed(1)) },
    { label: "Location & Setting", score: Math.min(9.9, +(hotel.guestRating + 0.1).toFixed(1)) },
    { label: "Hospitality & Service", score: Math.min(9.9, +(hotel.guestRating + 0.1).toFixed(1)) },
    { label: "Value for Money", score: Math.max(7.5, +(hotel.guestRating - 0.2).toFixed(1)) },
  ];

  const hotelJsonLd = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: hotel.name,
    description: hotel.description,
    url: `${SITE_CONFIG.siteUrl}/hotel/${hotel.slug}`,
    image: hotel.images.map((img) =>
      img.startsWith("http") ? img : `${SITE_CONFIG.siteUrl}${img}`
    ),
    address: {
      "@type": "PostalAddress",
      streetAddress: hotel.address,
      addressLocality: hotel.city,
      addressRegion: hotel.stateOrRegion,
      addressCountry: hotel.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: hotel.latitude,
      longitude: hotel.longitude,
    },
    starRating: {
      "@type": "Rating",
      ratingValue: hotel.starRating,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: hotel.guestRating,
      bestRating: 10,
      reviewCount: hotel.reviewCount,
    },
    priceRange:
      hotel.lowestPriceInr > 0
        ? `${formatInr(hotel.lowestPriceInr)} – ${formatInr(hotel.highestPriceInr)}`
        : "INR",
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd data={hotelJsonLd} />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-ink-muted">
        <Link href="/" className="hover:text-forest">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/hotels" className="hover:text-forest">
          Hotels
        </Link>{" "}
        /{" "}
        <Link href={`/hotels/${citySlug}`} className="hover:text-forest">
          {hotel.city}
        </Link>{" "}
        / <span className="text-ink">{hotel.name}</span>
      </nav>

      {/* Header */}
      <div className="mb-6 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-forest-soft px-3 py-1 text-xs font-semibold text-forest">
              {propertyTypeLabel(hotel.propertyType)}
            </span>
            <span
              className="inline-flex items-center gap-0.5 text-gold"
              aria-label={`${hotel.starRating} stars`}
            >
              {Array.from({ length: hotel.starRating }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </span>
          </div>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-5xl">
            {hotel.name}
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-secondary">
            <MapPin className="h-4 w-4 shrink-0 text-terracotta" />
            {hotel.address}
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-border-warm bg-white px-4 py-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-forest font-serif text-xl font-bold text-white tabular-nums">
            {hotel.guestRating.toFixed(1)}
          </span>
          <div>
            <p className="text-sm font-bold text-ink">
              {ratingVerdict(hotel.guestRating)}
            </p>
            <p className="text-xs text-ink-muted tabular-nums">
              Based on {hotel.reviewCount.toLocaleString("en-IN")} verified guest
              reviews
            </p>
          </div>
        </div>
      </div>

      {/* Photo Gallery + Lightbox */}
      <Gallery images={hotel.images} hotelName={hotel.name} />

      {/* Main Content + Sticky Best-Deal Sidebar */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-8">
          {/* Multi-Partner Price Comparison Table */}
          <CompareLivePrices slug={hotel.slug} />
          <section
            id="compare-prices"
            className="scroll-mt-24 rounded-3xl border border-border-warm bg-white p-6 sm:p-7"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-terracotta uppercase">
                  Multi-OTA Rate Comparison
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
                  Compare partner prices in INR
                </h2>
              </div>
              {hotel.savingsInr > 0 && (
                <span className="rounded-full bg-forest-soft px-3 py-1 text-xs font-semibold text-forest tabular-nums">
                  Save up to {formatInr(hotel.savingsInr)} / night
                </span>
              )}
            </div>

            {hotel.partnerPrices.length > 0 ? (
              <div className="mt-5 divide-y divide-border-warm overflow-hidden rounded-2xl border border-border-warm">
                {hotel.partnerPrices.map((p) => {
                  const badge = PARTNER_BADGE_STYLES[p.partnerName] ?? {
                    short: p.partnerName,
                    dot: "#57534E",
                  };
                  return (
                    <div
                      key={p.id}
                      className={clsx(
                        "flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:px-5",
                        p.isLowest ? "bg-forest-soft/45" : "bg-white"
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: badge.dot }}
                          />
                          <span className="text-sm font-bold text-ink">
                            {p.partnerName}
                          </span>
                          {p.isLowest && (
                            <span className="rounded-full bg-terracotta px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                              Lowest Price
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs font-medium text-ink-secondary">
                          {p.roomName}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] text-ink-muted">
                          <span
                            className={
                              p.freeCancellation
                                ? "font-medium text-forest"
                                : ""
                            }
                          >
                            {p.freeCancellation
                              ? "✓ Free cancellation"
                              : "Non-refundable rate"}
                          </span>
                          <span
                            className={
                              p.breakfastIncluded
                                ? "font-medium text-forest"
                                : ""
                            }
                          >
                            {p.breakfastIncluded
                              ? "✓ Breakfast included"
                              : "Room only"}
                          </span>
                          <span>
                            {p.taxesIncluded
                              ? "✓ Taxes included"
                              : "+ taxes & fees"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="text-left sm:text-right">
                          <p className="font-serif text-2xl font-bold text-ink tabular-nums">
                            {formatInr(p.priceInr)}
                          </p>
                          <p className="text-[11px] text-ink-muted">per night</p>
                        </div>
                        <DealButton
                          hotelSlug={hotel.slug}
                          hotelName={hotel.name}
                          city={hotel.city}
                          partnerName={p.partnerName}
                          targetUrl={p.deepLinkUrl}
                          subId={`detail_${hotel.slug.slice(0, 16)}_${badge.short.toLowerCase().replace(/[^a-z]/g, "")}`}
                          label="View Deal"
                          variant={p.isLowest ? "primary" : "secondary"}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-4 text-sm text-ink-secondary">
                Partner rates are currently refreshing for this property.
              </p>
            )}

            <p className="mt-3 text-[11px] text-ink-muted">
              Clicking &ldquo;View Deal&rdquo; opens the booking partner in a new
              tab with zero JetYatri surcharge. Final total including GST or
              local tourism fees is confirmed at partner checkout.
            </p>
          </section>

          {/* Description & Highlights */}
          <section className="rounded-3xl border border-border-warm bg-white p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              About {hotel.name}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
              {hotel.description}
            </p>

            {hotel.highlights.length > 0 && (
              <div className="mt-6 border-t border-border-warm pt-5">
                <h3 className="text-xs font-semibold tracking-[0.14em] text-forest uppercase">
                  Key Property Highlights
                </h3>
                <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {hotel.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-ink"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-soft text-forest">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Room Options */}
          {hotel.roomOptions.length > 0 && (
            <section className="rounded-3xl border border-border-warm bg-white p-6 sm:p-7">
              <h2 className="font-serif text-2xl font-semibold text-ink">
                Room &amp; Suite Categories
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4">
                {hotel.roomOptions.map((room) => (
                  <div
                    key={room.name}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-border-warm bg-canvas/70 p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-ink">
                        {room.name}
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-secondary">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-forest" />
                          {room.occupancy}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="h-3.5 w-3.5 text-forest" />
                          {room.bedInfo}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Utensils className="h-3.5 w-3.5 text-forest" />
                          {room.mealPlan}
                        </span>
                        {room.sizeSqFt && (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Maximize2 className="h-3.5 w-3.5 text-forest" />
                            {room.sizeSqFt} sq ft
                          </span>
                        )}
                      </div>
                      {room.perks && room.perks.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {room.perks.map((perk) => (
                            <span
                              key={perk}
                              className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary ring-1 ring-border-warm"
                            >
                              {perk}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="shrink-0 text-left sm:text-right">
                      <p className="text-[10px] font-semibold tracking-wide text-ink-muted uppercase">
                        Indicative from
                      </p>
                      <p className="font-serif text-xl font-bold text-ink tabular-nums">
                        {formatInr(room.basePriceInr)}
                        <span className="ml-1 font-sans text-xs font-normal text-ink-muted">
                          /night
                        </span>
                      </p>
                      {bestDeal && (
                        <DealButton
                          hotelSlug={hotel.slug}
                          hotelName={hotel.name}
                          city={hotel.city}
                          partnerName={bestDeal.partnerName}
                          targetUrl={bestDeal.deepLinkUrl}
                          subId={`room_${hotel.slug.slice(0, 14)}`}
                          label="Check Availability"
                          variant="secondary"
                          className="mt-2"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Amenities Grid */}
          <section className="rounded-3xl border border-border-warm bg-white p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Amenities &amp; Facilities
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {hotel.amenities.map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-2.5 rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink"
                >
                  <Check className="h-4 w-4 shrink-0 text-forest" />
                  <span className="truncate">{amenity}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Guest Review Summary */}
          <section className="rounded-3xl border border-border-warm bg-white p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-ink">
                  Guest Review Summary
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Aggregated sentiment across{" "}
                  {hotel.reviewCount.toLocaleString("en-IN")} partner-verified
                  stays
                </p>
              </div>
              <div className="text-right">
                <span className="font-serif text-3xl font-bold text-forest tabular-nums">
                  {hotel.guestRating.toFixed(1)}
                </span>
                <span className="text-sm text-ink-muted"> / 10</span>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {reviewSubscores.map((item) => (
                <div key={item.label}>
                  <div className="mb-1 flex justify-between text-xs font-semibold">
                    <span className="text-ink-secondary">{item.label}</span>
                    <span className="text-ink tabular-nums">
                      {item.score.toFixed(1)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-canvas-muted">
                    <div
                      className="h-full rounded-full bg-forest"
                      style={{ width: `${item.score * 10}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Location & Neighbourhood */}
          <section className="rounded-3xl border border-border-warm bg-white p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-ink">
                  Location &amp; Neighbourhood
                </h2>
                <p className="mt-1.5 text-sm text-ink-secondary">
                  {hotel.address}
                </p>
                <p className="mt-1 font-mono text-xs text-ink-muted tabular-nums">
                  Coordinates: {hotel.latitude.toFixed(4)}°,{" "}
                  {hotel.longitude.toFixed(4)}° · {hotel.city},{" "}
                  {hotel.stateOrRegion}, {hotel.country}
                </p>
              </div>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-forest px-4 py-2 text-xs font-semibold text-forest transition-colors hover:bg-forest hover:text-white"
              >
                Open in Google Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </section>
        </div>

        {/* Sticky Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-[92px] space-y-5">
            {bestDeal && (
              <div className="jy-shadow-soft rounded-3xl border border-border-warm bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-terracotta-soft px-3 py-1 text-[11px] font-bold tracking-wide text-terracotta uppercase">
                    Lowest Price Found
                  </span>
                  <span className="text-xs font-semibold text-ink-secondary">
                    {bestDeal.partnerName}
                  </span>
                </div>
                <p className="mt-3 font-serif text-4xl font-bold text-ink tabular-nums">
                  {formatInr(bestDeal.priceInr)}
                  <span className="ml-1 font-sans text-sm font-normal text-ink-muted">
                    / night
                  </span>
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {bestDeal.roomName} ·{" "}
                  {bestDeal.taxesIncluded ? "Taxes included" : "+ taxes & fees"}
                </p>

                <DealButton
                  hotelSlug={hotel.slug}
                  hotelName={hotel.name}
                  city={hotel.city}
                  partnerName={bestDeal.partnerName}
                  targetUrl={bestDeal.deepLinkUrl}
                  subId={`sticky_${hotel.slug.slice(0, 16)}`}
                  label={`View Deal on ${bestDeal.partnerName.replace(" Partner", "")}`}
                  variant="primary"
                  className="mt-5 w-full !py-3"
                />

                <a
                  href="#compare-prices"
                  className="mt-2.5 block text-center text-xs font-semibold text-forest hover:underline"
                >
                  Compare all {hotel.partnerPrices.length} partner rates ↓
                </a>

                <div className="mt-5 flex items-start gap-2 border-t border-border-warm pt-4 text-xs text-ink-secondary">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                  <span>
                    Zero booking markup. You reserve directly on the verified
                    partner website.
                  </span>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-border-warm bg-canvas-muted/80 p-5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest uppercase">
                <Compass className="h-4 w-4" />
                Budget This Trip
              </p>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Estimate total dining, transport, and sightseeing around a stay
                in {hotel.city}.
              </p>
              <Link
                href={`/planner?destination=${encodeURIComponent(hotel.city)}&budget=${Math.max(30000, Math.round((hotel.lowestPriceInr || 8000) * 6))}&days=4`}
                className="mt-3 inline-flex w-full items-center justify-center rounded-xl border border-forest bg-white px-4 py-2.5 text-xs font-semibold text-forest hover:bg-forest hover:text-white"
              >
                Open {hotel.city} Trip Planner
              </Link>
            </div>

            <div className="rounded-2xl border border-gold/40 bg-forest-deep p-5 text-white">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-light uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                JetYatri Privé Transfer
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                Pair {hotel.name} with a chauffeur-driven luxury car, helicopter
                transfer, or private jet into {hotel.city}.
              </p>
              <Link
                href={`/prive?destination=${encodeURIComponent(hotel.city)}#enquire`}
                className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-gold-light px-4 py-2.5 text-xs font-bold text-forest-deep hover:opacity-90"
              >
                Arrange Private Arrival
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* Similar Stays */}
      {similar.length > 0 && (
        <section className="mt-16 border-t border-border-warm pt-12">
          <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Similar stays you may love
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {similar.map((item) => (
              <HotelCard
                key={item.id}
                hotel={item}
                layout="grid"
                subIdPrefix="similar"
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
