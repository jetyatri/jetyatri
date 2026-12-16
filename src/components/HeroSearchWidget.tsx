"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BedDouble,
  Calendar,
  Car,
  Compass,
  IndianRupee,
  MapPin,
  Minus,
  Plane,
  Plus,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import clsx from "clsx";
import { CURATED_DESTINATIONS } from "@/lib/config";
import { getFutureDateIso } from "@/lib/format";
import { TRAVEL_STYLES } from "@/lib/planner";
import type { CharterCategoryValue, TravelStyleKey } from "@/lib/types";

type HeroTab = "hotels" | "planner" | "prive";

export function HeroSearchWidget() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<HeroTab>("hotels");

  // Hotels tab state
  const [destination, setDestination] = useState("");
  const [showDestMenu, setShowDestMenu] = useState(false);
  const [checkIn, setCheckIn] = useState(() => getFutureDateIso(7));
  const [checkOut, setCheckOut] = useState(() => getFutureDateIso(10));
  const [rooms, setRooms] = useState(1);
  const [guests, setGuests] = useState(2);
  const [showGuestMenu, setShowGuestMenu] = useState(false);

  // Planner tab state
  const [planDest, setPlanDest] = useState("Goa");
  const [planBudget, setPlanBudget] = useState("45000");
  const [planDays, setPlanDays] = useState("4");
  const [planStyle, setPlanStyle] = useState<TravelStyleKey>("couple");

  // Privé tab state
  const [charterCategory, setCharterCategory] =
    useState<CharterCategoryValue>("PRIVATE_JET");
  const [originCity, setOriginCity] = useState("Mumbai");
  const [charterDest, setCharterDest] = useState("Udaipur");
  const [charterDate, setCharterDate] = useState(() => getFutureDateIso(14));

  const destRef = useRef<HTMLDivElement>(null);
  const guestRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (destRef.current && !destRef.current.contains(e.target as Node)) {
        setShowDestMenu(false);
      }
      if (guestRef.current && !guestRef.current.contains(e.target as Node)) {
        setShowGuestMenu(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filteredDestinations = useMemo(() => {
    const q = destination.trim().toLowerCase();
    if (!q) return CURATED_DESTINATIONS.slice(0, 6);
    return CURATED_DESTINATIONS.filter(
      (d) =>
        d.city.toLowerCase().includes(q) ||
        d.stateOrRegion.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.aliases.some((a) => a.includes(q))
    );
  }, [destination]);

  function handleHotelSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination.trim()) params.set("q", destination.trim());
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    params.set("guests", String(guests));
    params.set("rooms", String(rooms));
    router.push(`/hotels?${params.toString()}`);
  }

  function handlePlannerSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams({
      destination: planDest.trim() || "Goa",
      budget: String(Math.max(5000, Number(planBudget) || 45000)),
      days: String(Math.max(1, Math.min(14, Number(planDays) || 4))),
      style: planStyle,
      guests: planStyle === "family" ? "4" : "2",
    });
    router.push(`/planner?${params.toString()}`);
  }

  function handlePriveSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams({
      category: charterCategory,
      origin: originCity.trim(),
      destination: charterDest.trim(),
      date: charterDate,
    });
    router.push(`/prive?${params.toString()}#enquire`);
  }

  const tabs: Array<{
    id: HeroTab;
    label: string;
    icon: typeof BedDouble;
    accent?: boolean;
  }> = [
    { id: "hotels", label: "Hotels & Stays", icon: BedDouble },
    { id: "planner", label: "Budget Trip Planner", icon: Compass },
    { id: "prive", label: "JetYatri Privé", icon: Sparkles, accent: true },
  ];

  return (
    <div className="jy-shadow-hero relative z-20 mx-auto w-full max-w-5xl rounded-3xl border border-border-warm bg-white p-3 sm:p-4">
      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Search modes"
        className="mb-3 flex flex-wrap items-center gap-1.5 border-b border-border-warm pb-3"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={clsx(
                "inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm",
                selected
                  ? tab.accent
                    ? "bg-forest-deep text-gold-light shadow-sm"
                    : "bg-forest text-white shadow-sm"
                  : "text-ink-secondary hover:bg-canvas-muted hover:text-ink"
              )}
            >
              <Icon
                className={clsx(
                  "h-4 w-4 shrink-0",
                  selected && tab.accent
                    ? "text-gold-light"
                    : tab.accent
                      ? "text-gold"
                      : ""
                )}
              />
              {tab.label}
            </button>
          );
        })}
        <span className="ml-auto hidden text-xs font-medium text-ink-muted lg:inline">
          {activeTab === "hotels" && "Comparing Agoda, Booking.com, Trip.com & MakeMyTrip"}
          {activeTab === "planner" && "Instant INR breakdown + matching stays"}
          {activeTab === "prive" && "Private jets, helicopters & luxury cars"}
        </span>
      </div>

      {/* Tab 1: Hotels & Stays */}
      {activeTab === "hotels" && (
        <form
          onSubmit={handleHotelSearch}
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12"
        >
          <div ref={destRef} className="relative sm:col-span-2 lg:col-span-4">
            <label
              htmlFor="hero-destination"
              className="block rounded-2xl border border-border-warm bg-canvas px-3.5 py-2.5 transition-colors focus-within:border-forest focus-within:bg-white"
            >
              <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                <MapPin className="h-3.5 w-3.5 text-forest" />
                Destination or Stay
              </span>
              <input
                id="hero-destination"
                type="text"
                value={destination}
                onFocus={() => setShowDestMenu(true)}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setShowDestMenu(true);
                }}
                placeholder="Goa, Udaipur, Manali, Dubai, Bali…"
                autoComplete="off"
                className="mt-0.5 w-full bg-transparent text-sm font-medium text-ink placeholder:text-ink-muted/75 focus:outline-none"
              />
            </label>

            {showDestMenu && (
              <div className="jy-shadow-hero absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-72 overflow-y-auto rounded-2xl border border-border-warm bg-white p-2">
                <p className="px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-ink-muted uppercase">
                  {destination.trim() ? "Matching destinations" : "Popular destinations"}
                </p>
                {filteredDestinations.length > 0 ? (
                  filteredDestinations.map((d) => (
                    <button
                      key={d.slug}
                      type="button"
                      onClick={() => {
                        setDestination(d.city);
                        setShowDestMenu(false);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-canvas-muted"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-forest-soft text-forest">
                          <MapPin className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-ink">
                            {d.city}
                          </span>
                          <span className="block truncate text-xs text-ink-muted">
                            {d.stateOrRegion === d.city
                              ? d.country
                              : `${d.stateOrRegion}, ${d.country}`}
                          </span>
                        </span>
                      </span>
                      <span className="shrink-0 text-[11px] font-medium text-ink-muted">
                        {d.bestTime}
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="px-3 py-3 text-xs text-ink-secondary">
                    Press Search to explore stays matching &ldquo;{destination}&rdquo;.
                  </p>
                )}
              </div>
            )}
          </div>

          <label className="block rounded-2xl border border-border-warm bg-canvas px-3.5 py-2.5 transition-colors focus-within:border-forest focus-within:bg-white lg:col-span-2">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
              <Calendar className="h-3.5 w-3.5 text-forest" />
              Check-in
            </span>
            <input
              type="date"
              value={checkIn}
              min={getFutureDateIso(0)}
              onChange={(e) => {
                const next = e.target.value;
                setCheckIn(next);
                if (checkOut && next >= checkOut) {
                  const dt = new Date(next);
                  dt.setDate(dt.getDate() + 2);
                  setCheckOut(dt.toISOString().slice(0, 10));
                }
              }}
              className="mt-0.5 w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
            />
          </label>

          <label className="block rounded-2xl border border-border-warm bg-canvas px-3.5 py-2.5 transition-colors focus-within:border-forest focus-within:bg-white lg:col-span-2">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
              <Calendar className="h-3.5 w-3.5 text-forest" />
              Check-out
            </span>
            <input
              type="date"
              value={checkOut}
              min={checkIn || getFutureDateIso(1)}
              onChange={(e) => setCheckOut(e.target.value)}
              className="mt-0.5 w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
            />
          </label>

          <div ref={guestRef} className="relative lg:col-span-2">
            <button
              type="button"
              onClick={() => setShowGuestMenu((p) => !p)}
              aria-expanded={showGuestMenu}
              className="flex h-full w-full cursor-pointer flex-col justify-center rounded-2xl border border-border-warm bg-canvas px-3.5 py-2.5 text-left transition-colors hover:border-border-strong focus:border-forest focus:bg-white focus:outline-none"
            >
              <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                <Users className="h-3.5 w-3.5 text-forest" />
                Guests &amp; Rooms
              </span>
              <span className="mt-0.5 truncate text-sm font-medium text-ink tabular-nums">
                {guests} {guests === 1 ? "Guest" : "Guests"} · {rooms}{" "}
                {rooms === 1 ? "Room" : "Rooms"}
              </span>
            </button>

            {showGuestMenu && (
              <div className="jy-shadow-hero absolute right-0 top-[calc(100%+8px)] z-50 w-64 rounded-2xl border border-border-warm bg-white p-4">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-semibold text-ink">Guests</p>
                    <p className="text-xs text-ink-muted">Adults &amp; children</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Decrease guests"
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border-warm text-ink hover:bg-canvas-muted"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-5 text-center text-sm font-semibold tabular-nums">
                      {guests}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase guests"
                      onClick={() => setGuests((g) => Math.min(16, g + 1))}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border-warm text-ink hover:bg-canvas-muted"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-border-warm py-2 pt-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">Rooms</p>
                    <p className="text-xs text-ink-muted">Separate rooms</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Decrease rooms"
                      onClick={() => setRooms((r) => Math.max(1, r - 1))}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border-warm text-ink hover:bg-canvas-muted"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-5 text-center text-sm font-semibold tabular-nums">
                      {rooms}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase rooms"
                      onClick={() => setRooms((r) => Math.min(8, r + 1))}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border-warm text-ink hover:bg-canvas-muted"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuestMenu(false)}
                  className="mt-2 w-full cursor-pointer rounded-xl bg-forest py-2 text-xs font-semibold text-white hover:bg-forest-hover"
                >
                  Done
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-forest px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-hover sm:col-span-2 lg:col-span-2"
          >
            <Search className="h-4 w-4" />
            Search Stays
          </button>
        </form>
      )}

      {/* Tab 2: Budget Trip Planner */}
      {activeTab === "planner" && (
        <form
          onSubmit={handlePlannerSubmit}
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12"
        >
          <label className="block rounded-2xl border border-border-warm bg-canvas px-3.5 py-2.5 focus-within:border-forest focus-within:bg-white lg:col-span-3">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
              <MapPin className="h-3.5 w-3.5 text-forest" />
              Destination
            </span>
            <input
              type="text"
              list="jetyatri-planner-cities"
              value={planDest}
              onChange={(e) => setPlanDest(e.target.value)}
              placeholder="e.g. Goa, Udaipur, Bali"
              className="mt-0.5 w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
            />
            <datalist id="jetyatri-planner-cities">
              {CURATED_DESTINATIONS.map((d) => (
                <option key={d.slug} value={d.city} />
              ))}
            </datalist>
          </label>

          <label className="block rounded-2xl border border-border-warm bg-canvas px-3.5 py-2.5 focus-within:border-forest focus-within:bg-white lg:col-span-3">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
              <IndianRupee className="h-3.5 w-3.5 text-terracotta" />
              Total Budget (INR)
            </span>
            <input
              type="number"
              min={5000}
              max={5000000}
              step={1000}
              value={planBudget}
              onChange={(e) => setPlanBudget(e.target.value)}
              className="mt-0.5 w-full bg-transparent text-sm font-semibold text-ink tabular-nums focus:outline-none"
            />
          </label>

          <label className="block rounded-2xl border border-border-warm bg-canvas px-3.5 py-2.5 focus-within:border-forest focus-within:bg-white lg:col-span-2">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
              <Calendar className="h-3.5 w-3.5 text-forest" />
              Trip Days
            </span>
            <select
              value={planDays}
              onChange={(e) => setPlanDays(e.target.value)}
              className="mt-0.5 w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
            >
              {[2, 3, 4, 5, 6, 7, 10].map((d) => (
                <option key={d} value={d}>
                  {d} Days ({d - 1} {d - 1 === 1 ? "Night" : "Nights"})
                </option>
              ))}
            </select>
          </label>

          <label className="block rounded-2xl border border-border-warm bg-canvas px-3.5 py-2.5 focus-within:border-forest focus-within:bg-white lg:col-span-2">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
              <Compass className="h-3.5 w-3.5 text-forest" />
              Travel Style
            </span>
            <select
              value={planStyle}
              onChange={(e) => setPlanStyle(e.target.value as TravelStyleKey)}
              className="mt-0.5 w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
            >
              {TRAVEL_STYLES.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className="inline-flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-terracotta px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover sm:col-span-2 lg:col-span-2"
          >
            Build Plan
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      )}

      {/* Tab 3: JetYatri Privé */}
      {activeTab === "prive" && (
        <form onSubmit={handlePriveSubmit} className="space-y-2.5">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "PRIVATE_JET", label: "Private Jet", icon: Plane },
                { id: "HELICOPTER", label: "Helicopter", icon: Compass },
                { id: "LUXURY_CAR", label: "Luxury Car", icon: Car },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = charterCategory === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCharterCategory(opt.id)}
                  className={clsx(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    active
                      ? "border-gold bg-gold-soft text-forest-deep"
                      : "border-border-warm bg-white text-ink-secondary hover:border-gold/40"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 text-gold" />
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
            <label className="block rounded-2xl border border-border-warm bg-canvas px-3.5 py-2.5 focus-within:border-gold focus-within:bg-white lg:col-span-3">
              <span className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                From (Origin)
              </span>
              <input
                type="text"
                value={originCity}
                onChange={(e) => setOriginCity(e.target.value)}
                placeholder="Mumbai, Delhi, Dehradun…"
                className="mt-0.5 w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
              />
            </label>
            <label className="block rounded-2xl border border-border-warm bg-canvas px-3.5 py-2.5 focus-within:border-gold focus-within:bg-white lg:col-span-4">
              <span className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                To (Destination)
              </span>
              <input
                type="text"
                value={charterDest}
                onChange={(e) => setCharterDest(e.target.value)}
                placeholder="Udaipur, Goa, Kedarnath, Dubai…"
                className="mt-0.5 w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
              />
            </label>
            <label className="block rounded-2xl border border-border-warm bg-canvas px-3.5 py-2.5 focus-within:border-gold focus-within:bg-white lg:col-span-2">
              <span className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                Travel Date
              </span>
              <input
                type="date"
                value={charterDate}
                min={getFutureDateIso(0)}
                onChange={(e) => setCharterDate(e.target.value)}
                className="mt-0.5 w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="inline-flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-gold/50 bg-forest-deep px-4 py-3 text-sm font-semibold text-gold-light transition-colors hover:bg-forest sm:col-span-2 lg:col-span-3"
            >
              Request VIP Quote
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
