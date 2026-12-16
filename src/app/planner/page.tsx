import type { Metadata } from "next";
import { PlannerClient } from "@/components/PlannerClient";
import { SITE_CONFIG } from "@/lib/config";
import { searchHotels } from "@/lib/hotels";
import { calculateTripPlan, normalizeTravelStyle } from "@/lib/planner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Smart Budget Trip Planner (INR)",
  description:
    "Build a transparent INR trip budget across accommodation, food, local transport, sightseeing, and buffer—paired with matching multi-OTA hotels and a day-by-day itinerary.",
  alternates: { canonical: "/planner" },
  openGraph: {
    title: `Smart Budget Trip Planner | ${SITE_CONFIG.name}`,
    description:
      "Instant INR category breakdown, matched hotel deals, and shareable day-by-day travel itineraries.",
    url: `${SITE_CONFIG.siteUrl}/planner`,
  },
};

type RawSearchParams = Record<string, string | string[] | undefined>;

function firstStr(val: string | string[] | undefined): string {
  return Array.isArray(val) ? (val[0] ?? "") : (val ?? "");
}

export default async function PlannerPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;
  const destination = firstStr(sp.destination).trim() || "Goa";
  const budgetRaw = Number.parseInt(firstStr(sp.budget) || "45000", 10);
  const daysRaw = Number.parseInt(firstStr(sp.days) || "4", 10);
  const guestsRaw = Number.parseInt(firstStr(sp.guests) || "2", 10);
  const style = normalizeTravelStyle(firstStr(sp.style));

  const budget = Number.isFinite(budgetRaw)
    ? Math.max(5000, Math.min(5_000_000, budgetRaw))
    : 45000;
  const days = Number.isFinite(daysRaw) ? Math.max(1, Math.min(14, daysRaw)) : 4;
  const guests = Number.isFinite(guestsRaw)
    ? Math.max(1, Math.min(12, guestsRaw))
    : 2;

  const initialPlan = calculateTripPlan({
    destination,
    totalBudgetInr: budget,
    days,
    guests,
    style,
  });

  const exactMatches = await searchHotels({
    city: initialPlan.destination,
    maxPrice: Math.max(2000, initialPlan.nightlyPerRoomBudgetInr),
    sort: "rating_desc",
    limit: 4,
  });

  const initialHotels =
    exactMatches.hotels.length > 0
      ? exactMatches.hotels
      : (
          await searchHotels({
            city: initialPlan.destination,
            sort: "price_asc",
            limit: 3,
          })
        ).hotels;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-3xl">
        <p className="text-xs font-semibold tracking-[0.16em] text-terracotta uppercase">
          Smart Budget Trip Planner
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
          Tailor your trip around a real INR budget.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
          Adjust your destination, total spend, duration, group size, and travel
          style. JetYatri allocates every rupee transparently, recommends
          matching multi-OTA stays, and generates a shareable itinerary.
        </p>
      </div>

      <PlannerClient
        initialDestination={initialPlan.destination}
        initialBudget={budget}
        initialDays={days}
        initialGuests={guests}
        initialStyle={style}
        initialHotels={initialHotels}
      />
    </div>
  );
}
