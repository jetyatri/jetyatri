import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Heart,
  Mountain,
  Plane,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CharterFleetExplorer } from "@/components/CharterFleetExplorer";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { SafeImage } from "@/components/SafeImage";
import {
  CHARTER_FAQS,
  CHARTER_FLEET,
  CHARTER_PILLARS,
} from "@/lib/charter-fleet";
import { SITE_CONFIG } from "@/lib/config";
import { charterCategoryLabel, formatInr } from "@/lib/format";
import { getSiteSettings } from "@/lib/settings";
import { charterCategoryEnum } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Private Jet, Helicopter & Luxury Car Charters Directory",
  description:
    "Compare specifications, passenger capacity, base hubs, and indicative INR rates for private jets, Char Dham helicopters, and chauffeur-driven luxury car rentals across India.",
  alternates: { canonical: "/charters" },
  openGraph: {
    title: `Charter Fleet Directory & INR Rate Guide | ${SITE_CONFIG.name}`,
    description:
      "Full fleet comparison for private jets, helicopters, and exotic wedding & VIP car rentals with instant enquiry.",
    url: `${SITE_CONFIG.siteUrl}/charters`,
    images: [
      {
        url: "/images/prive-helicopter.jpg",
        alt: "JetYatri Helicopter & Private Charter Directory",
      },
    ],
  },
};

const SPECIALTY_PROGRAMS = [
  {
    icon: Mountain,
    title: "Sacred Yatra & Himalayan Helicopters",
    subtitle: "Char Dham · Do Dham · Kedarnath · Vaishno Devi",
    description:
      "Depart from Sahastradhara Helipad (Dehradun) aboard high-altitude Airbus H125 and Bell 407/429 rotorcraft. Ideal for senior citizens and families seeking unhurried VIP darshan coordination, luggage guidance, and weather-buffered scheduling.",
    tag: "Helicopter Charter",
  },
  {
    icon: Heart,
    title: "Destination Wedding Air & Ground Fleets",
    subtitle: "Udaipur · Jaipur · Jodhpur · Goa · Dubai",
    description:
      "Coordinate guest-shuttle midsize jets, ceremonial helicopter arrivals and floral showers, plus Rolls-Royce Ghost bridal cars paired with matching Mercedes S-Class, E-Class, and Range Rover convoys managed by a single desk.",
    tag: "Weddings & VIP",
  },
  {
    icon: Building2,
    title: "Corporate Roadshows & Multi-City Circuits",
    subtitle: "Mumbai · Delhi NCR · Bengaluru · Hyderabad · Tier-2 Hubs",
    description:
      "Visit three Indian cities in a single working day without commercial layovers. Includes GST-compliant invoicing, private GA/FBO terminal boarding, confidential cabin layouts, and synchronized tarmac-to-boardroom sedans.",
    tag: "Executive Aviation",
  },
];

type RawSearchParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) =>
  Array.isArray(v) ? (v[0] ?? "") : (v ?? "");

export default async function ChartersPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const [sp, settings] = await Promise.all([searchParams, getSiteSettings()]);
  const catParsed = charterCategoryEnum.safeParse(first(sp.category).toUpperCase());
  const initialCategory = catParsed.success ? catParsed.data : undefined;

  return (
    <div className="bg-canvas">
      {/* Warm Editorial Directory Header (distinct from /prive dark hero) */}
      <section className="border-b border-border-warm bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <nav aria-label="Breadcrumb" className="mb-3 text-xs text-ink-muted">
              <Link href="/" className="hover:text-forest">
                Home
              </Link>{" "}
              / <span className="text-ink">Charters &amp; Fleet Directory</span>
            </nav>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-3.5 py-1 text-xs font-semibold tracking-[0.14em] text-forest-deep uppercase">
              <Plane className="h-3.5 w-3.5 text-gold" />
              India &amp; International Charter Directory
            </span>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
              Compare Charter Fleets, Specs &amp; Indicative INR Rates
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              Use our transparent directory to compare passenger capacity,
              range, baggage limits, base hubs, and starting INR pricing across
              private jets, helicopters, and chauffeur-driven luxury cars—then
              submit a single enquiry for verified operator quotes.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#enquire"
                className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-hover"
              >
                Get Itemized Quote
                <ArrowRight className="h-4 w-4 text-gold-light" />
              </a>
              <CopyEmailButton
                email={SITE_CONFIG.charterEmail}
                variant="gold"
              />
            </div>

            <div className="mt-6 flex flex-wrap gap-6 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ShieldCheck className="h-4 w-4 text-forest" />
                {CHARTER_FLEET.length} curated fleet classes
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="h-4 w-4 text-forest" />
                GST-ready transparent proposals
              </span>
              <Link
                href="/prive"
                className="inline-flex items-center gap-1 font-semibold text-gold hover:underline"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Explore JetYatri Privé lounge
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-2xl border border-border-warm">
              <SafeImage
                src="/images/prive-helicopter.jpg"
                alt="Twin-engine VIP helicopter overlooking Himalayan peaks"
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border-warm">
              <SafeImage
                src="/images/prive-jet.jpg"
                alt="Private jet charter on tarmac"
                sizes="20vw"
              />
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border-warm">
              <SafeImage
                src="/images/prive-car.jpg"
                alt="Chauffeur-driven luxury sedan outside heritage palace"
                sizes="20vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Quick 3-Pillar Summary Cards */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {CHARTER_PILLARS.map((p) => (
            <div
              key={p.category}
              className="rounded-2xl border border-border-warm bg-white p-6"
            >
              <p className="text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">
                {p.eyebrow}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
                {p.title}
              </h2>
              <p className="mt-1 text-xs font-medium text-ink-muted">
                {p.subtitle}
              </p>
              <p className="mt-3 font-serif text-xl font-bold text-forest tabular-nums">
                From {formatInr(p.startingFromInr)}{" "}
                <span className="font-sans text-xs font-normal text-ink-muted">
                  {p.rateUnit}
                </span>
              </p>
              <ul className="mt-4 space-y-1.5 border-t border-border-warm pt-3 text-xs text-ink-secondary">
                {p.tiers.map((t) => (
                  <li key={t.label}>
                    <strong className="text-ink">{t.label}:</strong> {t.detail}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Specialty Charter Programs */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-terracotta uppercase">
            Tailored Charter Programs
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
            Built for how India actually travels
          </h2>
        </div>
        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-3">
          {SPECIALTY_PROGRAMS.map((prog) => {
            const Icon = prog.icon;
            return (
              <div
                key={prog.title}
                className="rounded-2xl border border-border-warm bg-canvas-muted/65 p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-gold-light">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-ink-secondary ring-1 ring-border-warm">
                    {prog.tag}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-xl font-semibold text-ink">
                  {prog.title}
                </h3>
                <p className="mt-1 text-xs font-semibold text-gold">
                  {prog.subtitle}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                  {prog.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Side-by-Side Fleet Specification Matrix */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border-warm bg-white p-6 sm:p-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-forest uppercase">
            At-a-Glance Comparison
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Full Fleet Specification Matrix
          </h2>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border-warm text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                  <th className="pb-3 pr-4">Aircraft / Vehicle</th>
                  <th className="pb-3 pr-4">Category</th>
                  <th className="pb-3 pr-4">Capacity</th>
                  <th className="pb-3 pr-4">Range / Package</th>
                  <th className="pb-3 pr-4">Primary Hubs</th>
                  <th className="pb-3 text-right">Indicative Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm">
                {CHARTER_FLEET.map((item) => (
                  <tr key={item.id} className="hover:bg-canvas/70">
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-ink">{item.name}</p>
                      <p className="text-[11px] text-ink-muted">{item.tier}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-ink-secondary">
                      {charterCategoryLabel(item.category)}
                    </td>
                    <td className="py-3 pr-4 text-xs text-ink tabular-nums">
                      {item.capacity}
                    </td>
                    <td className="py-3 pr-4 text-xs text-ink-secondary">
                      {item.rangeOrUsage}
                    </td>
                    <td className="py-3 pr-4 text-xs text-ink-muted">
                      {item.baseHubs.slice(0, 3).join(", ")}
                    </td>
                    <td className="py-3 text-right tabular-nums">
                      <span className="font-semibold text-forest">
                        {formatInr(item.indicativeRateInr)}
                      </span>
                      <span className="block text-[10px] text-ink-muted">
                        {item.rateUnit}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Interactive Explorer, Route Benchmarks & Enquiry Form */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <CharterFleetExplorer
          defaultFilter={initialCategory ?? "ALL"}
          responseSla={settings.charter_response_sla}
          showRouteTable
          initialForm={{
            category: initialCategory ?? "PRIVATE_JET",
            originCity: first(sp.origin),
            destinationCity: first(sp.destination),
            travelDate: first(sp.date),
          }}
        />
      </div>

      {/* Pricing Transparency & FAQ */}
      <section className="border-t border-border-warm bg-white py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Booking, Permits &amp; Pricing Notes
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {CHARTER_FAQS.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-border-warm bg-canvas p-5"
              >
                <h3 className="font-serif text-base font-semibold text-ink">
                  {faq.question}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
