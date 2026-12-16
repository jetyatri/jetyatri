"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpDown,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import clsx from "clsx";
import { HotelCard } from "@/components/HotelCard";
import { COMMON_AMENITIES, CURATED_DESTINATIONS } from "@/lib/config";
import { formatInr, getNightCount, propertyTypeLabel } from "@/lib/format";
import type { HotelDTO, PropertyTypeValue } from "@/lib/types";

const PROPERTY_TYPES: PropertyTypeValue[] = [
  "HERITAGE",
  "RESORT",
  "BOUTIQUE_HOTEL",
  "VILLA",
  "HOMESTAY",
];

const PRICE_PRESETS = [
  { label: "Under ₹5,000", min: "", max: "5000" },
  { label: "₹5k – ₹12k", min: "5000", max: "12000" },
  { label: "₹12k – ₹20k", min: "12000", max: "20000" },
  { label: "₹20,000+", min: "20000", max: "" },
];

const FILTER_AMENITIES = COMMON_AMENITIES.slice(0, 10);

export interface InitialHotelFilterState {
  q?: string;
  city?: string;
  minPrice?: string;
  maxPrice?: string;
  stars?: number[];
  minRating?: string;
  propertyType?: PropertyTypeValue[];
  amenity?: string[];
  sort?: "recommended" | "price_asc" | "price_desc" | "rating_desc";
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  rooms?: number;
}

interface HotelFiltersProps {
  initialHotels: HotelDTO[];
  initialTotal: number;
  initialFilters: InitialHotelFilterState;
  lockedCity?: string;
  basePath?: string;
}

export function HotelFilters({
  initialHotels,
  initialTotal,
  initialFilters,
  lockedCity,
  basePath = "/hotels",
}: HotelFiltersProps) {
  const router = useRouter();
  const [hotels, setHotels] = useState<HotelDTO[]>(initialHotels);
  const [total, setTotal] = useState<number>(initialTotal);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [q, setQ] = useState(initialFilters.q ?? "");
  const [city, setCity] = useState(lockedCity ?? initialFilters.city ?? "");
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice ?? "");
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice ?? "");
  const [stars, setStars] = useState<number[]>(initialFilters.stars ?? []);
  const [minRating, setMinRating] = useState(initialFilters.minRating ?? "");
  const [propertyTypes, setPropertyTypes] = useState<PropertyTypeValue[]>(
    initialFilters.propertyType ?? []
  );
  const [amenities, setAmenities] = useState<string[]>(
    initialFilters.amenity ?? []
  );
  const [sort, setSort] = useState<
    "recommended" | "price_asc" | "price_desc" | "rating_desc"
  >(initialFilters.sort ?? "recommended");
  const [checkIn, setCheckIn] = useState(initialFilters.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(initialFilters.checkOut ?? "");
  const [guests, setGuests] = useState(initialFilters.guests ?? 2);

  const isFirstRender = useRef(true);
  const abortRef = useRef<AbortController | null>(null);

  const buildQueryString = useCallback(
    (overrides?: Partial<{
      q: string;
      city: string;
      minPrice: string;
      maxPrice: string;
      stars: number[];
      minRating: string;
      propertyTypes: PropertyTypeValue[];
      amenities: string[];
      sort: string;
      checkIn: string;
      checkOut: string;
      guests: number;
    }>) => {
      const state = {
        q,
        city: lockedCity ?? city,
        minPrice,
        maxPrice,
        stars,
        minRating,
        propertyTypes,
        amenities,
        sort,
        checkIn,
        checkOut,
        guests,
        ...overrides,
      };
      const params = new URLSearchParams();
      if (state.q.trim()) params.set("q", state.q.trim());
      if (state.city.trim()) params.set("city", state.city.trim());
      if (state.minPrice.trim()) params.set("minPrice", state.minPrice.trim());
      if (state.maxPrice.trim()) params.set("maxPrice", state.maxPrice.trim());
      if (state.stars.length > 0) params.set("stars", state.stars.join(","));
      if (state.minRating.trim()) params.set("minRating", state.minRating.trim());
      if (state.propertyTypes.length > 0) {
        params.set("propertyType", state.propertyTypes.join(","));
      }
      if (state.amenities.length > 0) {
        params.set("amenity", state.amenities.join(","));
      }
      if (state.sort && state.sort !== "recommended") {
        params.set("sort", state.sort);
      }
      if (state.checkIn) params.set("checkIn", state.checkIn);
      if (state.checkOut) params.set("checkOut", state.checkOut);
      if (state.guests && state.guests !== 2) {
        params.set("guests", String(state.guests));
      }
      return params;
    },
    [
      q,
      city,
      lockedCity,
      minPrice,
      maxPrice,
      stars,
      minRating,
      propertyTypes,
      amenities,
      sort,
      checkIn,
      checkOut,
      guests,
    ]
  );

  const runSearch = useCallback(async () => {
    const minNum = minPrice ? Number(minPrice) : undefined;
    const maxNum = maxPrice ? Number(maxPrice) : undefined;
    if (
      minNum !== undefined &&
      maxNum !== undefined &&
      Number.isFinite(minNum) &&
      Number.isFinite(maxNum) &&
      minNum > maxNum
    ) {
      setError("Minimum price cannot be higher than maximum price.");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const apiParams = buildQueryString();
    const urlParams = new URLSearchParams(apiParams);
    if (lockedCity) {
      urlParams.delete("city");
    }

    const qs = urlParams.toString();
    router.replace(qs ? `${basePath}?${qs}` : basePath, { scroll: false });

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/hotels/search?${apiParams.toString()}`, {
        signal: controller.signal,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        hotels?: HotelDTO[];
        total?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not refresh hotel deals.");
        return;
      }
      setHotels(data.hotels ?? []);
      setTotal(data.total ?? 0);
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError("Network issue while refreshing stays. Please retry.");
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [basePath, buildQueryString, lockedCity, maxPrice, minPrice, router]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      void runSearch();
    }, 280);
    return () => window.clearTimeout(timer);
  }, [runSearch]);

  function toggleStar(value: number) {
    setStars((prev) =>
      prev.includes(value) ? prev.filter((s) => s !== value) : [...prev, value]
    );
  }

  function togglePropertyType(value: PropertyTypeValue) {
    setPropertyTypes((prev) =>
      prev.includes(value) ? prev.filter((t) => t !== value) : [...prev, value]
    );
  }

  function toggleAmenity(value: string) {
    setAmenities((prev) =>
      prev.includes(value) ? prev.filter((a) => a !== value) : [...prev, value]
    );
  }

  function resetAll() {
    setQ("");
    if (!lockedCity) setCity("");
    setMinPrice("");
    setMaxPrice("");
    setStars([]);
    setMinRating("");
    setPropertyTypes([]);
    setAmenities([]);
    setSort("recommended");
    setError(null);
  }

  const activeFilterCount =
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    stars.length +
    (minRating ? 1 : 0) +
    propertyTypes.length +
    amenities.length +
    (!lockedCity && city ? 1 : 0);

  const nights = getNightCount(checkIn, checkOut);

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-lg font-semibold text-ink">
          Filter Stays
        </h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-terracotta hover:underline"
          >
            <RotateCcw className="h-3 w-3" />
            Reset ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Destination selector when not locked to /hotels/[city] */}
      {!lockedCity && (
        <div className="border-t border-border-warm pt-4">
          <label
            htmlFor="filter-city"
            className="block text-xs font-semibold tracking-wide text-ink-secondary uppercase"
          >
            Destination
          </label>
          <select
            id="filter-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="mt-2 w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          >
            <option value="">All Destinations (India &amp; Global)</option>
            {CURATED_DESTINATIONS.map((d) => (
              <option key={d.slug} value={d.city}>
                {d.city} ({d.country === "India" ? d.stateOrRegion : d.country})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* INR Price Range */}
      <div className="border-t border-border-warm pt-4">
        <p className="text-xs font-semibold tracking-wide text-ink-secondary uppercase">
          Nightly Price (₹ INR)
        </p>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <label className="block">
            <span className="sr-only">Minimum price in INR</span>
            <input
              type="number"
              min={0}
              step={500}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min ₹"
              className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm tabular-nums focus:border-forest focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="sr-only">Maximum price in INR</span>
            <input
              type="number"
              min={0}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max ₹"
              className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm tabular-nums focus:border-forest focus:bg-white focus:outline-none"
            />
          </label>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((preset) => {
            const active = minPrice === preset.min && maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  if (active) {
                    setMinPrice("");
                    setMaxPrice("");
                  } else {
                    setMinPrice(preset.min);
                    setMaxPrice(preset.max);
                  }
                }}
                className={clsx(
                  "cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  active
                    ? "border-forest bg-forest text-white"
                    : "border-border-warm bg-white text-ink-secondary hover:border-forest/50"
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Star Rating */}
      <div className="border-t border-border-warm pt-4">
        <p className="text-xs font-semibold tracking-wide text-ink-secondary uppercase">
          Star Rating
        </p>
        <div className="mt-2.5 flex gap-2">
          {[5, 4, 3].map((s) => {
            const active = stars.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => toggleStar(s)}
                className={clsx(
                  "inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border py-2 text-xs font-semibold transition-colors",
                  active
                    ? "border-forest bg-forest text-white"
                    : "border-border-warm bg-white text-ink hover:border-forest/50"
                )}
              >
                {s}
                <Star
                  className={clsx(
                    "h-3.5 w-3.5",
                    active ? "fill-gold-light text-gold-light" : "fill-gold text-gold"
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Minimum Guest Rating */}
      <div className="border-t border-border-warm pt-4">
        <p className="text-xs font-semibold tracking-wide text-ink-secondary uppercase">
          Guest Rating
        </p>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          {[
            { label: "Any", value: "" },
            { label: "8.5+", value: "8.5" },
            { label: "9.0+", value: "9" },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setMinRating(opt.value)}
              className={clsx(
                "cursor-pointer rounded-xl border py-2 text-xs font-semibold transition-colors tabular-nums",
                minRating === opt.value
                  ? "border-forest bg-forest-soft text-forest"
                  : "border-border-warm bg-white text-ink-secondary hover:border-forest/40"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Property Type */}
      <div className="border-t border-border-warm pt-4">
        <p className="text-xs font-semibold tracking-wide text-ink-secondary uppercase">
          Property Type
        </p>
        <div className="mt-2.5 space-y-2">
          {PROPERTY_TYPES.map((type) => (
            <label
              key={type}
              className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-secondary hover:text-ink"
            >
              <input
                type="checkbox"
                checked={propertyTypes.includes(type)}
                onChange={() => togglePropertyType(type)}
                className="h-4 w-4 rounded border-border-strong accent-forest"
              />
              <span>{propertyTypeLabel(type)}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Amenities */}
      <div className="border-t border-border-warm pt-4">
        <p className="text-xs font-semibold tracking-wide text-ink-secondary uppercase">
          Amenities
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {FILTER_AMENITIES.map((item) => {
            const active = amenities.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleAmenity(item)}
                className={clsx(
                  "cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-forest bg-forest-soft text-forest"
                    : "border-border-warm bg-white text-ink-secondary hover:border-forest/40"
                )}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Compact Sticky-style Search & Sort Bar */}
      <div className="jy-shadow-soft rounded-2xl border border-border-warm bg-white p-3.5 sm:p-4">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={
                lockedCity
                  ? `Search hotels or areas in ${lockedCity}…`
                  : "Search city, hotel name, or neighbourhood…"
              }
              aria-label="Search hotels"
              className="w-full rounded-xl border border-border-warm bg-canvas py-2.5 pl-10 pr-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>

          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            aria-label="Check-in date"
            className="rounded-xl border border-border-warm bg-canvas px-3 py-2.5 text-xs font-medium text-ink focus:border-forest focus:bg-white focus:outline-none md:col-span-2"
          />
          <input
            type="date"
            value={checkOut}
            min={checkIn || undefined}
            onChange={(e) => setCheckOut(e.target.value)}
            aria-label="Check-out date"
            className="rounded-xl border border-border-warm bg-canvas px-3 py-2.5 text-xs font-medium text-ink focus:border-forest focus:bg-white focus:outline-none md:col-span-2"
          />

          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            aria-label="Number of guests"
            className="rounded-xl border border-border-warm bg-canvas px-3 py-2.5 text-xs font-medium text-ink focus:border-forest focus:bg-white focus:outline-none md:col-span-1"
          >
            {[1, 2, 3, 4, 5, 6, 8].map((g) => (
              <option key={g} value={g}>
                {g} {g === 1 ? "Guest" : "Guests"}
              </option>
            ))}
          </select>

          <div className="relative md:col-span-2">
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <select
              value={sort}
              onChange={(e) =>
                setSort(
                  e.target.value as
                    | "recommended"
                    | "price_asc"
                    | "price_desc"
                    | "rating_desc"
                )
              }
              aria-label="Sort stays"
              className="w-full rounded-xl border border-border-warm bg-canvas py-2.5 pl-8 pr-2.5 text-xs font-semibold text-ink focus:border-forest focus:bg-white focus:outline-none"
            >
              <option value="recommended">Recommended</option>
              <option value="price_asc">Lowest Price</option>
              <option value="rating_desc">Highest Rated</option>
              <option value="price_desc">Highest Price</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-warm pt-3 text-xs text-ink-secondary">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-ink tabular-nums">
              {total} {total === 1 ? "stay" : "stays"} found
            </span>
            {nights > 1 && (
              <span className="rounded-full bg-forest-soft px-2 py-0.5 font-medium text-forest">
                {nights} nights selected
              </span>
            )}
            {maxPrice && (
              <span className="rounded-full bg-terracotta-soft px-2 py-0.5 font-medium text-terracotta tabular-nums">
                Up to {formatInr(Number(maxPrice))}/night
              </span>
            )}
            {loading && (
              <span className="inline-flex items-center gap-1 text-forest">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Updating…
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-white px-3.5 py-1.5 text-xs font-semibold text-ink lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </button>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-[92px] rounded-2xl border border-border-warm bg-white p-5">
            {filterPanel}
          </div>
        </aside>

        <div className="space-y-5 lg:col-span-9">
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-terracotta/40 bg-terracotta-soft px-4 py-3 text-sm font-medium text-terracotta"
            >
              {error}
            </div>
          )}

          {hotels.length > 0 ? (
            <div
              className={clsx(
                "space-y-5 transition-opacity duration-200",
                loading && "opacity-65"
              )}
            >
              {hotels.map((hotel) => (
                <HotelCard
                  key={hotel.id}
                  hotel={hotel}
                  layout="list"
                  nights={nights}
                  subIdPrefix={lockedCity ? `city_${lockedCity.toLowerCase()}` : "search"}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-border-warm bg-white px-6 py-14 text-center">
              <p className="font-serif text-xl font-semibold text-ink">
                No stays match those exact filters
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
                Try widening your INR nightly budget, removing an amenity filter,
                or resetting filters to compare all curated properties.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-hover"
              >
                <RotateCcw className="h-4 w-4" />
                Reset all filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink/50 backdrop-blur-xs lg:hidden">
          <div className="flex h-full w-full max-w-sm flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-warm px-5 py-4">
              <span className="font-serif text-lg font-semibold">Filters</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close filters"
                className="cursor-pointer rounded-full p-1.5 text-ink-secondary hover:bg-canvas-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">{filterPanel}</div>
            <div className="border-t border-border-warm p-4">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="w-full cursor-pointer rounded-xl bg-forest py-3 text-sm font-semibold text-white"
              >
                Show {total} {total === 1 ? "stay" : "stays"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
