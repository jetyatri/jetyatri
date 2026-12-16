import Link from "next/link";
import { Check, MapPin, Star } from "lucide-react";
import clsx from "clsx";
import { SafeImage } from "@/components/SafeImage";
import { DealButton } from "@/components/DealButton";
import { PARTNER_BADGE_STYLES } from "@/lib/config";
import {
  formatInr,
  propertyTypeLabel,
  ratingVerdict,
} from "@/lib/format";
import type { HotelDTO } from "@/lib/types";

interface HotelCardProps {
  hotel: HotelDTO;
  layout?: "grid" | "list";
  nights?: number;
  subIdPrefix?: string;
}

export function HotelCard({
  hotel,
  layout = "grid",
  nights = 1,
  subIdPrefix = "card",
}: HotelCardProps) {
  const bestDeal = hotel.partnerPrices[0] ?? null;
  const displayedPartners =
    layout === "list"
      ? hotel.partnerPrices.slice(0, 4)
      : hotel.partnerPrices.slice(0, 3);
  const locationText =
    hotel.stateOrRegion.toLowerCase() === hotel.city.toLowerCase()
      ? `${hotel.city}, ${hotel.country}`
      : `${hotel.city}, ${hotel.stateOrRegion}`;

  if (layout === "list") {
    return (
      <article className="jy-shadow-soft group grid grid-cols-1 overflow-hidden rounded-2xl border border-border-warm bg-white transition-all hover:border-border-strong lg:grid-cols-12">
        {/* Image */}
        <Link
          href={`/hotel/${hotel.slug}`}
          className="relative block aspect-[16/10] w-full overflow-hidden lg:col-span-4 lg:aspect-auto lg:min-h-[260px]"
        >
          <SafeImage
            src={hotel.images[0]}
            alt={`${hotel.name} in ${hotel.city}`}
            sizes="(max-width: 1024px) 100vw, 33vw"
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-forest-deep backdrop-blur-sm">
            {propertyTypeLabel(hotel.propertyType)}
          </span>
        </Link>

        {/* Info & Amenities */}
        <div className="flex flex-col justify-between p-5 lg:col-span-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-gold" aria-label={`${hotel.starRating} star property`}>
                  {Array.from({ length: hotel.starRating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <h3 className="mt-1 font-serif text-xl font-semibold leading-snug text-ink">
                  <Link
                    href={`/hotel/${hotel.slug}`}
                    className="transition-colors hover:text-forest"
                  >
                    {hotel.name}
                  </Link>
                </h3>
                <p className="mt-1 flex items-center gap-1 text-xs font-medium text-ink-secondary">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-terracotta" />
                  <span className="truncate">{locationText}</span>
                </p>
              </div>

              <div className="shrink-0 text-right">
                <span className="inline-flex items-center rounded-lg bg-forest px-2 py-1 text-sm font-bold text-white tabular-nums">
                  {hotel.guestRating.toFixed(1)}
                </span>
                <p className="mt-0.5 text-[11px] font-semibold text-ink">
                  {ratingVerdict(hotel.guestRating)}
                </p>
                <p className="text-[10px] text-ink-muted tabular-nums">
                  {hotel.reviewCount.toLocaleString("en-IN")} reviews
                </p>
              </div>
            </div>

            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
              {hotel.shortDescription}
            </p>

            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {hotel.amenities.slice(0, 5).map((amenity) => (
                <span
                  key={amenity}
                  className="rounded-full border border-border-warm bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary"
                >
                  {amenity}
                </span>
              ))}
              {hotel.amenities.length > 5 && (
                <span className="rounded-full bg-canvas-muted px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                  +{hotel.amenities.length - 5} more
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-warm pt-3 text-xs">
            <div className="flex flex-wrap items-center gap-3 text-forest">
              {bestDeal?.freeCancellation && (
                <span className="inline-flex items-center gap-1 font-medium">
                  <Check className="h-3.5 w-3.5" /> Free cancellation
                </span>
              )}
              {bestDeal?.breakfastIncluded && (
                <span className="inline-flex items-center gap-1 font-medium">
                  <Check className="h-3.5 w-3.5" /> Breakfast incl.
                </span>
              )}
            </div>
            <Link
              href={`/hotel/${hotel.slug}`}
              className="font-semibold text-forest underline-offset-4 hover:underline"
            >
              Details &amp; rooms →
            </Link>
          </div>
        </div>

        {/* Multi-OTA Comparison Column */}
        <div className="flex flex-col justify-between border-t border-border-warm bg-canvas/70 p-4 lg:col-span-3 lg:border-l lg:border-t-0">
          {bestDeal ? (
            <>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full bg-terracotta-soft px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-terracotta uppercase">
                    Lowest Price
                  </span>
                  {hotel.savingsInr > 0 && (
                    <span className="text-[11px] font-semibold text-forest tabular-nums">
                      Save {formatInr(hotel.savingsInr)}
                    </span>
                  )}
                </div>

                <div className="mt-2">
                  <p className="text-xs font-medium text-ink-secondary">
                    via {bestDeal.partnerName}
                  </p>
                  <p className="font-serif text-2xl font-bold text-ink tabular-nums">
                    {formatInr(bestDeal.priceInr)}
                    <span className="ml-1 font-sans text-xs font-normal text-ink-muted">
                      / night
                    </span>
                  </p>
                  <p className="text-[11px] text-ink-muted tabular-nums">
                    {bestDeal.taxesIncluded ? "Taxes & fees included" : "+ taxes & fees"}
                    {nights > 1
                      ? ` · ${formatInr(bestDeal.priceInr * nights)} for ${nights}n`
                      : ""}
                  </p>
                </div>

                <DealButton
                  hotelSlug={hotel.slug}
                  hotelName={hotel.name}
                  city={hotel.city}
                  partnerName={bestDeal.partnerName}
                  targetUrl={bestDeal.deepLinkUrl}
                  subId={`${subIdPrefix}_${hotel.slug.slice(0, 18)}_best`}
                  label="View Deal"
                  variant="primary"
                  className="mt-3 w-full"
                />
              </div>

              <div className="mt-3.5 space-y-1.5 border-t border-border-warm pt-3">
                <p className="text-[10px] font-semibold tracking-[0.12em] text-ink-muted uppercase">
                  Compare {displayedPartners.length} partners
                </p>
                {displayedPartners.map((p) => {
                  const style = PARTNER_BADGE_STYLES[p.partnerName] ?? {
                    short: p.partnerName,
                    dot: "#57534E",
                  };
                  return (
                    <div
                      key={p.id}
                      className={clsx(
                        "flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs",
                        p.isLowest
                          ? "bg-white font-semibold text-ink ring-1 ring-forest/20"
                          : "text-ink-secondary"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-1.5 truncate">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: style.dot }}
                        />
                        <span className="truncate">{style.short}</span>
                      </span>
                      <DealButton
                        hotelSlug={hotel.slug}
                        hotelName={hotel.name}
                        city={hotel.city}
                        partnerName={p.partnerName}
                        targetUrl={p.deepLinkUrl}
                        subId={`${subIdPrefix}_${hotel.slug.slice(0, 14)}_${style.short.toLowerCase().replace(/[^a-z]/g, "")}`}
                        label={formatInr(p.priceInr)}
                        variant="compact"
                        className={clsx(
                          "tabular-nums !px-2 !py-0.5 !text-xs",
                          !p.isLowest && "!bg-transparent !text-ink-secondary hover:!bg-white hover:!text-forest"
                        )}
                      />
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-xs text-ink-muted">Rates updating</p>
              <Link
                href={`/hotel/${hotel.slug}`}
                className="mt-2 rounded-xl bg-forest px-4 py-2 text-xs font-semibold text-white"
              >
                View Property
              </Link>
            </div>
          )}
        </div>
      </article>
    );
  }

  // Grid layout (Home featured & Similar stays)
  return (
    <article className="jy-shadow-soft group flex h-full flex-col overflow-hidden rounded-2xl border border-border-warm bg-white transition-all hover:-translate-y-0.5 hover:border-border-strong">
      <Link
        href={`/hotel/${hotel.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden"
      >
        <SafeImage
          src={hotel.images[0]}
          alt={`${hotel.name} in ${hotel.city}`}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-forest-deep backdrop-blur-sm">
          {propertyTypeLabel(hotel.propertyType)}
        </span>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-forest-deep/90 px-2.5 py-1 text-xs font-bold text-white tabular-nums backdrop-blur-sm">
          <Star className="h-3 w-3 fill-gold-light text-gold-light" />
          {hotel.guestRating.toFixed(1)}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-ink-secondary">
          <span className="inline-flex min-w-0 items-center gap-1 font-medium">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-terracotta" />
            <span className="truncate">{locationText}</span>
          </span>
          <span className="shrink-0 text-[11px] text-ink-muted tabular-nums">
            {hotel.starRating}★ · {hotel.reviewCount} reviews
          </span>
        </div>

        <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug text-ink">
          <Link
            href={`/hotel/${hotel.slug}`}
            className="transition-colors hover:text-forest"
          >
            {hotel.name}
          </Link>
        </h3>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {hotel.amenities.slice(0, 3).map((a) => (
            <span
              key={a}
              className="rounded-full bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary ring-1 ring-border-warm"
            >
              {a}
            </span>
          ))}
        </div>

        {/* Side-by-side OTA comparison strip */}
        {displayedPartners.length > 0 && (
          <div className="mt-4 rounded-xl border border-border-warm bg-canvas/80 p-2.5">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-wide text-terracotta uppercase">
                Lowest Price Compared
              </span>
              {hotel.savingsInr > 0 && (
                <span className="text-[10px] font-semibold text-forest tabular-nums">
                  Save {formatInr(hotel.savingsInr)}
                </span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {displayedPartners.map((p) => {
                const style = PARTNER_BADGE_STYLES[p.partnerName] ?? {
                  short: p.partnerName,
                  dot: "#57534E",
                };
                return (
                  <div
                    key={p.id}
                    className={clsx(
                      "rounded-lg px-2 py-1.5 text-center",
                      p.isLowest
                        ? "border border-forest/30 bg-white shadow-2xs"
                        : "bg-transparent"
                    )}
                  >
                    <p className="truncate text-[10px] font-medium text-ink-muted">
                      {style.short}
                    </p>
                    <p
                      className={clsx(
                        "mt-0.5 text-xs font-bold tabular-nums",
                        p.isLowest ? "text-forest" : "text-ink-secondary"
                      )}
                    >
                      {formatInr(p.priceInr)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          {bestDeal ? (
            <>
              <div>
                <p className="text-[11px] text-ink-muted">
                  From · {bestDeal.partnerName.replace(" Partner", "")}
                </p>
                <p className="font-serif text-xl font-bold text-ink tabular-nums">
                  {formatInr(bestDeal.priceInr)}
                  <span className="ml-1 font-sans text-xs font-normal text-ink-muted">
                    /night
                  </span>
                </p>
              </div>
              <DealButton
                hotelSlug={hotel.slug}
                hotelName={hotel.name}
                city={hotel.city}
                partnerName={bestDeal.partnerName}
                targetUrl={bestDeal.deepLinkUrl}
                subId={`${subIdPrefix}_${hotel.slug.slice(0, 18)}`}
                label="View Deal"
                variant="primary"
              />
            </>
          ) : (
            <Link
              href={`/hotel/${hotel.slug}`}
              className="w-full rounded-xl bg-forest py-2.5 text-center text-sm font-semibold text-white hover:bg-forest-hover"
            >
              Explore Stay
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
