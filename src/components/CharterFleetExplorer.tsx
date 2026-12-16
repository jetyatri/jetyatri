"use client";

import { useState } from "react";
import { ArrowDownRight, Briefcase, Gauge, MapPin, Users } from "lucide-react";
import clsx from "clsx";
import { SafeImage } from "@/components/SafeImage";
import { CharterForm, type CharterFormInitial } from "@/components/CharterForm";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import {
  CHARTER_FLEET,
  POPULAR_CHARTER_ROUTES,
} from "@/lib/charter-fleet";
import { SITE_CONFIG } from "@/lib/config";
import { charterCategoryLabel, formatInr } from "@/lib/format";
import type { CharterCategoryValue } from "@/lib/types";

interface CharterFleetExplorerProps {
  initialForm?: CharterFormInitial;
  responseSla?: string;
  showRouteTable?: boolean;
  defaultFilter?: "ALL" | CharterCategoryValue;
}

export function CharterFleetExplorer({
  initialForm,
  responseSla,
  showRouteTable = true,
  defaultFilter = "ALL",
}: CharterFleetExplorerProps) {
  const [filter, setFilter] = useState<"ALL" | CharterCategoryValue>(
    defaultFilter
  );
  const [selectedPref, setSelectedPref] = useState<{
    category: CharterCategoryValue;
    vehicleName: string;
    origin?: string;
    destination?: string;
    nonce: number;
  } | null>(null);

  const visibleFleet =
    filter === "ALL"
      ? CHARTER_FLEET
      : CHARTER_FLEET.filter((item) => item.category === filter);

  function jumpToForm(payload: {
    category: CharterCategoryValue;
    vehicleName: string;
    origin?: string;
    destination?: string;
  }) {
    setSelectedPref((prev) => ({ ...payload, nonce: (prev?.nonce ?? 0) + 1 }));
    const el = document.getElementById("enquire");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <div className="space-y-16">
      {/* Fleet Filter + Cards */}
      <section id="fleet" className="scroll-mt-24">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-gold uppercase">
              Curated Partner Fleet
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
              Aircraft, Rotorcraft &amp; Chauffeur Marques
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "ALL", label: `All (${CHARTER_FLEET.length})` },
                { id: "PRIVATE_JET", label: "Private Jets" },
                { id: "HELICOPTER", label: "Helicopters" },
                { id: "LUXURY_CAR", label: "Luxury Cars" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={clsx(
                  "cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
                  filter === tab.id
                    ? "border-forest-deep bg-forest-deep text-gold-light"
                    : "border-border-warm bg-white text-ink-secondary hover:border-gold/50 hover:text-ink"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleFleet.map((item) => (
            <article
              key={item.id}
              className="jy-shadow-soft group flex flex-col overflow-hidden rounded-2xl border border-border-warm bg-white transition-all hover:border-gold/50"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <SafeImage
                  src={item.image}
                  fallbackSrc={item.fallbackImage}
                  alt={item.name}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <span className="absolute left-3 top-3 rounded-full bg-forest-deep/90 px-3 py-1 text-[11px] font-semibold text-gold-light backdrop-blur-sm">
                  {item.tier}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <p className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                  {charterCategoryLabel(item.category)}
                </p>
                <h3 className="mt-1 font-serif text-xl font-semibold text-ink">
                  {item.name}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                  {item.description}
                </p>

                <dl className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-canvas p-3 text-xs">
                  <div className="flex items-center gap-1.5 text-ink-secondary">
                    <Users className="h-3.5 w-3.5 shrink-0 text-gold" />
                    <span className="truncate">{item.capacity}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-ink-secondary">
                    <Gauge className="h-3.5 w-3.5 shrink-0 text-gold" />
                    <span className="truncate">{item.cruiseOrSpec}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-ink-secondary">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-forest" />
                    <span className="truncate">{item.rangeOrUsage}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-ink-secondary">
                    <Briefcase className="h-3.5 w-3.5 shrink-0 text-forest" />
                    <span className="truncate">{item.luggage}</span>
                  </div>
                </dl>

                <div className="mt-3 flex flex-wrap gap-1">
                  {item.baseHubs.slice(0, 4).map((hub) => (
                    <span
                      key={hub}
                      className="rounded-full border border-border-warm px-2 py-0.5 text-[10px] font-medium text-ink-muted"
                    >
                      {hub}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex items-end justify-between gap-3 border-t border-border-warm pt-4 mt-4">
                  <div>
                    <p className="text-[10px] font-semibold tracking-wide text-ink-muted uppercase">
                      Indicative from
                    </p>
                    <p className="font-serif text-lg font-bold text-ink tabular-nums">
                      {formatInr(item.indicativeRateInr)}
                    </p>
                    <p className="text-[10px] text-ink-muted">{item.rateUnit}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      jumpToForm({
                        category: item.category,
                        vehicleName: item.name,
                      })
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-forest-hover"
                  >
                    Enquire
                    <ArrowDownRight className="h-3.5 w-3.5 text-gold-light" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Popular Routes Table */}
      {showRouteTable && (
        <section className="rounded-3xl border border-border-warm bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-gold uppercase">
                Indicative Sector Benchmarks
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
                Popular Charter Routes &amp; Estimates
              </h2>
            </div>
            <p className="text-xs text-ink-muted">
              Guide rates in INR · Exact quote depends on dates, tail positioning &amp; GST
            </p>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-warm text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                  <th className="pb-3 pr-4">Route</th>
                  <th className="pb-3 pr-4">Mode</th>
                  <th className="pb-3 pr-4">Recommended Class</th>
                  <th className="pb-3 pr-4">Est. Time</th>
                  <th className="pb-3 pr-4 text-right">Indicative From</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm">
                {POPULAR_CHARTER_ROUTES.map((route) => (
                  <tr key={route.id} className="hover:bg-canvas/70">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-ink">
                        {route.origin} → {route.destination}
                      </p>
                      <p className="text-xs text-ink-muted">{route.notes}</p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className="inline-flex rounded-full bg-gold-soft px-2.5 py-0.5 text-xs font-semibold text-forest-deep">
                        {charterCategoryLabel(route.category)}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-ink-secondary">
                      {route.recommendedClass}
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-medium text-ink tabular-nums">
                      {route.duration}
                    </td>
                    <td className="py-3.5 pr-4 text-right font-serif text-base font-bold text-ink tabular-nums">
                      {formatInr(route.indicativeFromInr)}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          jumpToForm({
                            category: route.category,
                            vehicleName: "",
                            origin: route.origin,
                            destination: route.destination,
                          })
                        }
                        className="cursor-pointer rounded-full border border-forest px-3 py-1 text-xs font-semibold text-forest transition-colors hover:bg-forest hover:text-white"
                      >
                        Quote
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Enquiry Form + Direct Concierge Card */}
      <section
        id="enquire"
        className="scroll-mt-24 grid grid-cols-1 gap-7 lg:grid-cols-12"
      >
        <div className="lg:col-span-8">
          <CharterForm
            initial={initialForm}
            selectedPref={selectedPref}
            responseSla={responseSla}
          />
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-3xl border border-gold/45 bg-forest-deep p-6 text-white sm:p-7">
            <p className="text-xs font-semibold tracking-[0.16em] text-gold-light uppercase">
              Direct Concierge Desk
            </p>
            <h3 className="mt-2 font-serif text-2xl font-semibold">
              Prefer to write to us directly?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              Share your manifest, preferred departure window, or wedding fleet
              brief straight with our aviation &amp; chauffeur coordinators.
            </p>
            <div className="mt-5">
              <CopyEmailButton
                email={SITE_CONFIG.charterEmail}
                variant="dark"
                className="w-full justify-between"
              />
            </div>
            <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-xs text-white/80">
              <li>• Vetted DGCA-compliant NSOP &amp; international operators</li>
              <li>• Transparent itemized INR &amp; GST-ready proposals</li>
              <li>• Single point of contact from quote to touchdown</li>
              <li>• Strict client discretion &amp; NDA support on request</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-border-warm bg-gold-soft/70 p-5 text-xs leading-relaxed text-ink-secondary">
            <p className="font-semibold text-ink">
              Empty-Leg &amp; Multi-Leg Advisory
            </p>
            <p className="mt-1">
              Have flexible travel dates by ±24 hours? Mention it in the notes
              field so our desk can match repositioning empty-leg jets on busy
              Mumbai, Delhi, Goa, Bengaluru, and Dubai corridors.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
