"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import clsx from "clsx";
import { formatInr } from "@/lib/format";
import { calculateTripPlan, TRAVEL_STYLES } from "@/lib/planner";
import type { TravelStyleKey } from "@/lib/types";

const QUICK_CITIES = ["Goa", "Udaipur", "Manali", "Munnar", "Jaipur", "Bali"];

export function PlannerPreview() {
  const [destination, setDestination] = useState("Udaipur");
  const [budget, setBudget] = useState(65000);
  const [days, setDays] = useState(4);
  const [style, setStyle] = useState<TravelStyleKey>("couple");

  const plan = useMemo(
    () =>
      calculateTripPlan({
        destination,
        totalBudgetInr: budget,
        days,
        guests: style === "family" ? 4 : 2,
        style,
      }),
    [destination, budget, days, style]
  );

  const launchHref = `/planner?destination=${encodeURIComponent(destination)}&budget=${budget}&days=${days}&style=${style}&guests=${style === "family" ? 4 : 2}`;

  return (
    <div className="jy-shadow-soft grid grid-cols-1 overflow-hidden rounded-3xl border border-border-warm bg-white lg:grid-cols-12">
      <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-terracotta-soft px-3 py-1 text-xs font-semibold text-terracotta">
            <Compass className="h-3.5 w-3.5" />
            Smart Budget Trip Planner
          </span>
          <h2 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Know where every rupee goes before you pack.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
            Slide your total INR budget, pick your travel style, and instantly
            unlock a balanced category split, nightly stay cap, matching OTA
            deals, and a day-by-day itinerary.
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">
                Destination
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_CITIES.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setDestination(city)}
                    className={clsx(
                      "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                      destination === city
                        ? "border-forest bg-forest text-white"
                        : "border-border-warm bg-canvas text-ink-secondary hover:border-forest/40"
                    )}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <label
                  htmlFor="preview-budget-slider"
                  className="font-semibold tracking-wide text-ink-muted uppercase"
                >
                  Total Trip Budget (excl. flights)
                </label>
                <span className="font-serif text-xl font-bold text-forest tabular-nums">
                  {formatInr(budget)}
                </span>
              </div>
              <input
                id="preview-budget-slider"
                type="range"
                min={15000}
                max={250000}
                step={5000}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="jy-range w-full"
              />
              <div className="mt-1 flex justify-between text-[11px] text-ink-muted tabular-nums">
                <span>₹15,000</span>
                <span>₹1,25,000</span>
                <span>₹2,50,000</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold tracking-wide text-ink-muted uppercase">
                  Duration
                </span>
                <select
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2.5 text-sm font-medium text-ink focus:border-forest focus:outline-none"
                >
                  {[3, 4, 5, 6, 7].map((d) => (
                    <option key={d} value={d}>
                      {d} Days / {d - 1} Nights
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold tracking-wide text-ink-muted uppercase">
                  Style
                </span>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value as TravelStyleKey)}
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2.5 text-sm font-medium text-ink focus:border-forest focus:outline-none"
                >
                  {TRAVEL_STYLES.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>

        <div className="mt-7">
          <Link
            href={launchHref}
            className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-hover"
          >
            Open Full {destination} Itinerary &amp; Stays
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Live Breakdown Card */}
      <div className="flex flex-col justify-between border-t border-border-warm bg-canvas-muted/70 p-6 sm:p-8 lg:col-span-6 lg:border-l lg:border-t-0 lg:p-10">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-semibold tracking-[0.12em] text-ink-muted uppercase">
                Live Allocation · {plan.destination}
              </p>
              <p className="mt-0.5 font-serif text-2xl font-semibold text-ink">
                {plan.days} Days · {plan.style.label}
              </p>
            </div>
            <div className="rounded-xl border border-border-warm bg-white px-3.5 py-2 text-right">
              <p className="text-[10px] font-semibold tracking-wide text-ink-muted uppercase">
                Stay Cap / Night
              </p>
              <p className="text-base font-bold text-forest tabular-nums">
                {formatInr(plan.nightlyPerRoomBudgetInr)}
              </p>
            </div>
          </div>

          {/* Segmented Horizontal Bar */}
          <div
            className="mt-5 flex h-3.5 w-full overflow-hidden rounded-full bg-border-warm"
            aria-hidden="true"
          >
            {plan.categories.map((cat) => (
              <div
                key={cat.key}
                style={{
                  width: `${cat.percentage}%`,
                  backgroundColor: cat.color,
                }}
                className="h-full transition-all duration-300"
              />
            ))}
          </div>

          <ul className="mt-5 space-y-3">
            {plan.categories.map((cat) => (
              <li
                key={cat.key}
                className="flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-white px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {cat.label}
                    </p>
                    <p className="truncate text-xs text-ink-muted">{cat.note}</p>
                  </div>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <p className="text-sm font-bold text-ink">
                    {formatInr(cat.amountInr)}
                  </p>
                  <p className="text-[11px] text-ink-muted">{cat.percentage}%</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-5 rounded-xl border border-forest/15 bg-forest-soft/80 px-4 py-3 text-xs leading-relaxed text-forest-deep">
          <strong className="font-semibold">{plan.feasibility.headline}:</strong>{" "}
          {plan.feasibility.advice}
        </p>
      </div>
    </div>
  );
}
