"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BedDouble,
  Calendar,
  Check,
  CheckCircle2,
  Compass,
  IndianRupee,
  Link2,
  Loader2,
  MapPin,
  Moon,
  Sparkles,
  Sun,
  Sunset,
  Users,
} from "lucide-react";
import clsx from "clsx";
import { HotelCard } from "@/components/HotelCard";
import { CURATED_DESTINATIONS } from "@/lib/config";
import { formatInr } from "@/lib/format";
import {
  calculateTripPlan,
  TRAVEL_STYLES,
  type BudgetCategoryItem,
} from "@/lib/planner";
import type { HotelDTO, TravelStyleKey } from "@/lib/types";

interface PlannerClientProps {
  initialDestination: string;
  initialBudget: number;
  initialDays: number;
  initialGuests: number;
  initialStyle: TravelStyleKey;
  initialHotels: HotelDTO[];
}

const BUDGET_PRESETS = [20000, 45000, 75000, 125000, 225000];

export function PlannerClient({
  initialDestination,
  initialBudget,
  initialDays,
  initialGuests,
  initialStyle,
  initialHotels,
}: PlannerClientProps) {
  const [destination, setDestination] = useState(initialDestination);
  const [budget, setBudget] = useState(initialBudget);
  const [days, setDays] = useState(initialDays);
  const [guests, setGuests] = useState(initialGuests);
  const [style, setStyle] = useState<TravelStyleKey>(initialStyle);
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [matchingHotels, setMatchingHotels] = useState<HotelDTO[]>(initialHotels);
  const [fallbackMode, setFallbackMode] = useState<"exact" | "city_all" | "global_budget">("exact");
  const [loadingHotels, setLoadingHotels] = useState(false);

  const plan = useMemo(
    () =>
      calculateTripPlan({
        destination,
        totalBudgetInr: budget,
        days,
        guests,
        style,
      }),
    [destination, budget, days, guests, style]
  );

  // Sync URL query params softly and fetch matching stays within nightly per-room budget
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      const qs = new URLSearchParams({
        destination: plan.destination,
        budget: String(plan.totalBudgetInr),
        days: String(plan.days),
        guests: String(plan.guests),
        style: plan.style.key,
      });
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `/planner?${qs.toString()}`);
      }

      setLoadingHotels(true);
      try {
        const cap = Math.max(2000, plan.nightlyPerRoomBudgetInr);
        const exactRes = await fetch(
          `/api/hotels/search?city=${encodeURIComponent(plan.destination)}&maxPrice=${cap}&sort=rating_desc&limit=4`,
          { signal: controller.signal }
        );
        const exactData = (await exactRes.json()) as {
          ok?: boolean;
          hotels?: HotelDTO[];
        };

        if (exactData.ok && exactData.hotels && exactData.hotels.length > 0) {
          setMatchingHotels(exactData.hotels);
          setFallbackMode("exact");
          return;
        }

        // Fallback 1: show closest-priced stays in the same destination
        const cityRes = await fetch(
          `/api/hotels/search?city=${encodeURIComponent(plan.destination)}&sort=price_asc&limit=3`,
          { signal: controller.signal }
        );
        const cityData = (await cityRes.json()) as {
          ok?: boolean;
          hotels?: HotelDTO[];
        };
        if (cityData.ok && cityData.hotels && cityData.hotels.length > 0) {
          setMatchingHotels(cityData.hotels);
          setFallbackMode("city_all");
          return;
        }

        // Fallback 2: show curated stays anywhere within nightly cap
        const globalRes = await fetch(
          `/api/hotels/search?maxPrice=${cap}&sort=rating_desc&limit=3`,
          { signal: controller.signal }
        );
        const globalData = (await globalRes.json()) as {
          ok?: boolean;
          hotels?: HotelDTO[];
        };
        setMatchingHotels(globalData.hotels ?? []);
        setFallbackMode("global_budget");
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.warn("Planner hotel fetch failed:", err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingHotels(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [
    plan.destination,
    plan.totalBudgetInr,
    plan.days,
    plan.guests,
    plan.style.key,
    plan.nightlyPerRoomBudgetInr,
  ]);

  async function handleCopyShareLink() {
    const qs = new URLSearchParams({
      destination: plan.destination,
      budget: String(plan.totalBudgetInr),
      days: String(plan.days),
      guests: String(plan.guests),
      style: plan.style.key,
    });
    const shareUrl = `${window.location.origin}/planner?${qs.toString()}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const input = document.createElement("input");
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2400);
  }

  // Build SVG donut arcs cleanly
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = useMemo(() => {
    return plan.categories.reduce<
      Array<BudgetCategoryItem & { dash: number; offset: number }>
    >((acc, cat) => {
      const fraction = cat.amountInr / Math.max(1, plan.totalBudgetInr);
      const dash = fraction * circumference;
      const prev = acc[acc.length - 1];
      const offset = prev ? prev.offset + prev.dash : 0;
      acc.push({ ...cat, dash, offset });
      return acc;
    }, []);
  }, [plan.categories, plan.totalBudgetInr, circumference]);

  const activeCategory =
    plan.categories.find((c) => c.key === hoveredCat) ?? null;

  return (
    <div className="space-y-10">
      {/* Top Interactive Control Panel + Budget Breakdown */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Controls */}
        <section className="jy-shadow-soft rounded-3xl border border-border-warm bg-white p-6 sm:p-7 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Trip Parameters
            </h2>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-canvas px-3 py-1.5 text-xs font-semibold text-forest transition-colors hover:bg-forest hover:text-white"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Link Copied!
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" />
                  Share Plan
                </>
              )}
            </button>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <label
                htmlFor="planner-dest"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink-secondary uppercase"
              >
                <MapPin className="h-3.5 w-3.5 text-forest" />
                Destination
              </label>
              <input
                id="planner-dest"
                type="text"
                list="planner-destinations-list"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Goa, Udaipur, Manali, Dubai, Bali…"
                className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink focus:border-forest focus:bg-white focus:outline-none"
              />
              <datalist id="planner-destinations-list">
                {CURATED_DESTINATIONS.map((d) => (
                  <option key={d.slug} value={d.city} />
                ))}
              </datalist>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {["Goa", "Udaipur", "Jaipur", "Manali", "Munnar", "Rishikesh", "Dubai", "Bali"].map(
                  (c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setDestination(c)}
                      className={clsx(
                        "cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                        plan.destination.toLowerCase() === c.toLowerCase()
                          ? "border-forest bg-forest text-white"
                          : "border-border-warm bg-white text-ink-secondary hover:border-forest/40"
                      )}
                    >
                      {c}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="planner-budget"
                  className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink-secondary uppercase"
                >
                  <IndianRupee className="h-3.5 w-3.5 text-terracotta" />
                  Total Budget (INR)
                </label>
                <span className="text-xs font-semibold text-forest tabular-nums">
                  {formatInr(plan.perPersonTotalInr)} / person
                </span>
              </div>
              <input
                id="planner-budget"
                type="number"
                min={5000}
                max={5000000}
                step={1000}
                value={budget}
                onChange={(e) =>
                  setBudget(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-base font-bold text-ink tabular-nums focus:border-forest focus:bg-white focus:outline-none"
              />
              <input
                type="range"
                aria-label="Adjust total budget"
                min={10000}
                max={300000}
                step={2500}
                value={Math.min(300000, Math.max(10000, budget))}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="jy-range mt-3 w-full"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {BUDGET_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setBudget(preset)}
                    className={clsx(
                      "cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums transition-colors",
                      budget === preset
                        ? "border-terracotta bg-terracotta-soft text-terracotta"
                        : "border-border-warm bg-white text-ink-secondary hover:border-terracotta/40"
                    )}
                  >
                    {formatInr(preset)}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink-secondary uppercase">
                  <Calendar className="h-3.5 w-3.5 text-forest" />
                  Number of Days
                </span>
                <select
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2.5 text-sm font-medium text-ink focus:border-forest focus:bg-white focus:outline-none"
                >
                  {[2, 3, 4, 5, 6, 7, 8, 10, 12].map((d) => (
                    <option key={d} value={d}>
                      {d} Days ({d - 1} {d - 1 === 1 ? "Night" : "Nights"})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink-secondary uppercase">
                  <Users className="h-3.5 w-3.5 text-forest" />
                  Guests
                </span>
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2.5 text-sm font-medium text-ink focus:border-forest focus:bg-white focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10].map((g) => (
                    <option key={g} value={g}>
                      {g} {g === 1 ? "Traveller" : "Travellers"}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink-secondary uppercase">
                <Compass className="h-3.5 w-3.5 text-forest" />
                Travel Style
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {TRAVEL_STYLES.map((s) => {
                  const active = style === s.key;
                  return (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => setStyle(s.key)}
                      className={clsx(
                        "cursor-pointer rounded-2xl border p-3 text-left transition-all",
                        active
                          ? "border-forest bg-forest-soft/80 ring-1 ring-forest/20"
                          : "border-border-warm bg-white hover:border-border-strong"
                      )}
                    >
                      <p className="text-xs font-bold text-ink">{s.label}</p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-ink-secondary">
                        {s.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Transparent Category Breakdown */}
        <section className="jy-shadow-soft flex flex-col justify-between rounded-3xl border border-border-warm bg-white p-6 sm:p-7 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-warm pb-5">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-terracotta uppercase">
                  Transparent INR Breakdown
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
                  {plan.destination} · {plan.days} Days, {plan.nights}{" "}
                  {plan.nights === 1 ? "Night" : "Nights"}
                </h2>
                <p className="mt-1 text-xs text-ink-secondary">
                  {plan.guests} {plan.guests === 1 ? "guest" : "guests"} (
                  {plan.roomsNeeded} {plan.roomsNeeded === 1 ? "room" : "rooms"}) ·{" "}
                  {plan.style.label} · Excludes intercity flights/trains
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                  Total Planned
                </p>
                <p className="font-serif text-3xl font-bold text-forest tabular-nums">
                  {formatInr(plan.totalBudgetInr)}
                </p>
              </div>
            </div>

            {/* Key KPI Strip */}
            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-border-warm bg-canvas p-3.5">
                <p className="text-[10px] font-semibold tracking-wide text-ink-muted uppercase">
                  Max Stay / Room / Night
                </p>
                <p className="mt-1 font-serif text-lg font-bold text-forest tabular-nums sm:text-xl">
                  {formatInr(plan.nightlyPerRoomBudgetInr)}
                </p>
              </div>
              <div className="rounded-2xl border border-border-warm bg-canvas p-3.5">
                <p className="text-[10px] font-semibold tracking-wide text-ink-muted uppercase">
                  Per Person Total
                </p>
                <p className="mt-1 font-serif text-lg font-bold text-ink tabular-nums sm:text-xl">
                  {formatInr(plan.perPersonTotalInr)}
                </p>
              </div>
              <div className="rounded-2xl border border-border-warm bg-canvas p-3.5">
                <p className="text-[10px] font-semibold tracking-wide text-ink-muted uppercase">
                  Per Person / Day
                </p>
                <p className="mt-1 font-serif text-lg font-bold text-ink tabular-nums sm:text-xl">
                  {formatInr(plan.perPersonPerDayInr)}
                </p>
              </div>
            </div>

            {/* Interactive SVG Donut + Category List */}
            <div className="mt-6 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              <div className="relative mx-auto flex h-44 w-44 items-center justify-center sm:col-span-5">
                <svg
                  viewBox="0 0 160 160"
                  className="h-full w-full -rotate-90"
                  role="img"
                  aria-label="Trip budget category allocation chart"
                >
                  <circle
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke="#EFEAE2"
                    strokeWidth="20"
                  />
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.key}
                      cx="80"
                      cy="80"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={hoveredCat === seg.key ? 24 : 20}
                      strokeDasharray={`${Math.max(0, seg.dash - 1.5)} ${circumference}`}
                      strokeDashoffset={-seg.offset}
                      className="cursor-pointer transition-all duration-300"
                      onMouseEnter={() => setHoveredCat(seg.key)}
                      onMouseLeave={() => setHoveredCat(null)}
                    />
                  ))}
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                  <span className="text-[10px] font-semibold tracking-wide text-ink-muted uppercase">
                    {activeCategory ? activeCategory.label.split(" ")[0] : "100% Split"}
                  </span>
                  <span className="mt-0.5 font-serif text-base font-bold text-ink tabular-nums">
                    {formatInr(
                      activeCategory
                        ? activeCategory.amountInr
                        : plan.totalBudgetInr
                    )}
                  </span>
                  {activeCategory && (
                    <span className="text-[10px] font-semibold text-forest tabular-nums">
                      {activeCategory.percentage}% of budget
                    </span>
                  )}
                </div>
              </div>

              <ul className="space-y-2.5 sm:col-span-7">
                {plan.categories.map((cat) => (
                  <li
                    key={cat.key}
                    onMouseEnter={() => setHoveredCat(cat.key)}
                    onMouseLeave={() => setHoveredCat(null)}
                    className={clsx(
                      "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors",
                      hoveredCat === cat.key
                        ? "border-forest/40 bg-canvas"
                        : "border-border-warm bg-white"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {cat.label}
                        </p>
                        <p className="truncate text-[11px] text-ink-muted">
                          {cat.note} · ~{formatInr(cat.perDayInr)}/
                          {cat.key === "accommodation" ? "night" : "day"}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right tabular-nums">
                      <p className="text-sm font-bold text-ink">
                        {formatInr(cat.amountInr)}
                      </p>
                      <p className="text-[11px] font-medium text-ink-muted">
                        {cat.percentage}%
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Feasibility Banner */}
          <div
            className={clsx(
              "mt-6 flex items-start gap-3 rounded-2xl border p-4 text-sm",
              plan.feasibility.level === "comfortable" &&
                "border-forest/25 bg-forest-soft text-forest-deep",
              plan.feasibility.level === "balanced" &&
                "border-gold/35 bg-gold-soft text-ink",
              plan.feasibility.level === "tight" &&
                "border-terracotta/35 bg-terracotta-soft text-ink"
            )}
          >
            {plan.feasibility.level === "tight" ? (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
            )}
            <div>
              <p className="font-semibold">{plan.feasibility.headline}</p>
              <p className="mt-0.5 text-xs leading-relaxed opacity-90">
                {plan.feasibility.advice}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Matching Stays Section */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-forest uppercase">
              <BedDouble className="h-4 w-4" />
              Matched to Your Nightly Cap ({formatInr(plan.nightlyPerRoomBudgetInr)}/night)
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
              {fallbackMode === "exact" &&
                `Recommended Stays in ${plan.destination}`}
              {fallbackMode === "city_all" &&
                `Closest-Priced Stays in ${plan.destination}`}
              {fallbackMode === "global_budget" &&
                `Curated Stays Within ${formatInr(plan.nightlyPerRoomBudgetInr)}/night`}
            </h2>
            {fallbackMode === "city_all" && (
              <p className="mt-1 text-sm text-ink-secondary">
                No listed {plan.destination} stay falls strictly under{" "}
                {formatInr(plan.nightlyPerRoomBudgetInr)}/night—here are the
                lowest multi-OTA rates in {plan.destination} so you can adjust
                your budget or stay length.
              </p>
            )}
            {fallbackMode === "global_budget" && (
              <p className="mt-1 text-sm text-ink-secondary">
                We don&apos;t have partner-listed hotels in {plan.destination}{" "}
                yet—here are top-rated stays across our network matching your
                nightly room budget.
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {loadingHotels && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-forest">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Matching stays…
              </span>
            )}
            <Link
              href={`/hotels?maxPrice=${plan.nightlyPerRoomBudgetInr}`}
              className="text-sm font-semibold text-forest underline-offset-4 hover:underline"
            >
              Browse all stays →
            </Link>
          </div>
        </div>

        {matchingHotels.length > 0 ? (
          <div className="space-y-4">
            {matchingHotels.map((hotel) => (
              <HotelCard
                key={hotel.id}
                hotel={hotel}
                layout="list"
                nights={plan.nights}
                subIdPrefix="planner"
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-border-warm bg-white p-8 text-center text-sm text-ink-secondary">
            Increase your total budget slightly to unlock curated partner hotels
            starting from ₹2,850/night.
          </div>
        )}
      </section>

      {/* Day-by-Day Itinerary + Local Tips */}
      <section className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-terracotta uppercase">
              Structured Itinerary
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
              Day-by-Day Plan for {plan.destination}
            </h2>
          </div>

          <div className="space-y-4">
            {plan.itinerary.map((day) => (
              <article
                key={day.day}
                className="rounded-2xl border border-border-warm bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm pb-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest text-xs font-bold text-white tabular-nums">
                      D{day.day}
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                        Day {day.day}
                      </p>
                      <h3 className="font-serif text-lg font-semibold text-ink">
                        {day.theme}
                      </h3>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="text-[10px] font-semibold tracking-wide text-ink-muted uppercase">
                      Est. Day Spend
                    </p>
                    <p className="text-sm font-bold text-forest">
                      {formatInr(day.totalDayEstimateInr)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
                  {day.slots.map((slot) => {
                    const Icon =
                      slot.period === "Morning"
                        ? Sun
                        : slot.period === "Afternoon"
                          ? Sunset
                          : Moon;
                    return (
                      <div
                        key={slot.period}
                        className="flex flex-col justify-between rounded-xl bg-canvas p-3.5"
                      >
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-semibold text-ink-muted">
                            <span className="inline-flex items-center gap-1 text-forest uppercase">
                              <Icon className="h-3.5 w-3.5 text-gold" />
                              {slot.period}
                            </span>
                            <span className="tabular-nums">
                              ~{formatInr(slot.estimatedInr)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-sm font-semibold text-ink">
                            {slot.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                            {slot.detail}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {day.stayEstimateInr > 0 && (
                  <p className="mt-3 text-right text-[11px] text-ink-muted tabular-nums">
                    Includes {formatInr(day.stayEstimateInr)} allocated for
                    overnight stay ({plan.roomsNeeded}{" "}
                    {plan.roomsNeeded === 1 ? "room" : "rooms"}).
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-border-warm bg-white p-6">
            <h3 className="font-serif text-lg font-semibold text-ink">
              Local Insider Tips · {plan.destination}
            </h3>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-secondary">
              {plan.localTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-soft text-[11px] font-bold text-forest">
                    {i + 1}
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-forest bg-white px-4 py-2.5 text-sm font-semibold text-forest transition-colors hover:bg-forest hover:text-white"
            >
              {copiedLink ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
              {copiedLink ? "Shareable URL Copied" : "Copy Shareable Plan Link"}
            </button>
          </div>

          <div className="rounded-2xl border border-gold/40 bg-forest-deep p-6 text-white">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-gold-light uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Upgrade Your Arrival
            </span>
            <h3 className="mt-2 font-serif text-xl font-semibold">
              Arrive in {plan.destination} with JetYatri Privé
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/75">
              Need a chauffeur-driven luxury SUV, helicopter hop, or private jet
              for your group? Our concierge crafts custom quotes around your
              itinerary.
            </p>
            <Link
              href={`/prive?destination=${encodeURIComponent(plan.destination)}#enquire`}
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-gold-light px-4 py-2.5 text-xs font-bold text-forest-deep transition-opacity hover:opacity-90"
            >
              Enquire for Private Transfer →
            </Link>
          </div>
        </aside>
      </section>
    </div>
  );
}
