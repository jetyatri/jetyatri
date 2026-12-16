import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  Check,
  Clock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CharterFleetExplorer } from "@/components/CharterFleetExplorer";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { SafeImage } from "@/components/SafeImage";
import {
  CHARTER_FAQS,
  CHARTER_PILLARS,
  CHARTER_PROCESS_STEPS,
} from "@/lib/charter-fleet";
import { SITE_CONFIG } from "@/lib/config";
import { formatInr } from "@/lib/format";
import { getSiteSettings } from "@/lib/settings";
import { charterCategoryEnum } from "@/lib/validation";
import type { CharterCategoryValue } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "JetYatri Privé — Private Jets, Helicopters & Luxury Cars",
  description:
    "Bespoke VIP charter concierge across India and international routes. Enquire for private jets, Char Dham & executive helicopters, and chauffeur-driven luxury cars.",
  alternates: { canonical: "/prive" },
  openGraph: {
    title: `JetYatri Privé — Private Aviation & Luxury Mobility | ${SITE_CONFIG.name}`,
    description:
      "Light, midsize & heavy private jets, single & twin-engine helicopters, and flagship chauffeur-driven cars. Direct desk: jetyatri@gmail.com.",
    url: `${SITE_CONFIG.siteUrl}/prive`,
    images: [{ url: "/images/prive-jet.jpg", alt: "JetYatri Privé Private Jet" }],
  },
};

type RawSearchParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) =>
  Array.isArray(v) ? (v[0] ?? "") : (v ?? "");

export default async function PrivePage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const [sp, settings] = await Promise.all([searchParams, getSiteSettings()]);
  const catParsed = charterCategoryEnum.safeParse(first(sp.category).toUpperCase());
  const initialCategory: CharterCategoryValue | undefined = catParsed.success
    ? catParsed.data
    : undefined;

  return (
    <div className="bg-canvas">
      {/* Editorial Dark-Forest & Aviation-Gold Hero */}
      <section className="relative overflow-hidden bg-forest-deep text-white">
        <div className="absolute inset-0">
          <SafeImage
            src="/images/prive-jet.jpg"
            alt="JetYatri Privé private business jet on tarmac at golden hour"
            priority
            sizes="100vw"
            className="object-cover opacity-55"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-forest-deep via-forest-deep/80 to-forest-deep/40"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-light/40 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-[0.18em] text-gold-light uppercase backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              JetYatri Privé · Concierge Division
            </span>
            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Private Jets, Helicopters &amp; Chauffeur-Driven Luxury.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/82 sm:text-lg">
              Quiet, unhurried journeys orchestrated around your timetable.
              Whether flying C-suite leadership to Dubai, taking family on a
              sacred Himalayan helicopter yatra, or coordinating a royal Udaipur
              wedding fleet, one dedicated desk handles every leg.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#enquire"
                className="inline-flex items-center gap-2 rounded-full bg-gold-light px-6 py-3.5 text-sm font-bold text-forest-deep transition-opacity hover:opacity-92"
              >
                Request a VIP Quote
                <ArrowDown className="h-4 w-4" />
              </a>
              <CopyEmailButton
                email={SITE_CONFIG.charterEmail}
                variant="dark"
              />
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-6 text-xs text-white/80">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold-light" />
                DGCA-compliant NSOP &amp; vetted global partners
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-gold-light" />
                {settings.charter_response_sla}
              </span>
              <Link
                href="/charters"
                className="font-semibold text-gold-light underline underline-offset-4 hover:text-white"
              >
                View full specs &amp; comparison matrix →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Three Core Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-gold uppercase">
            Three Pillars of Privé
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">
            Every tier of bespoke mobility, seamlessly linked
          </h2>
        </div>

        <div className="mt-10 space-y-8">
          {CHARTER_PILLARS.map((pillar, index) => (
            <article
              key={pillar.category}
              className="jy-shadow-soft grid grid-cols-1 overflow-hidden rounded-3xl border border-border-warm bg-white lg:grid-cols-12"
            >
              <div
                className={`relative aspect-[16/10] w-full lg:col-span-5 lg:aspect-auto lg:min-h-[340px] ${
                  index % 2 === 1 ? "lg:order-2" : ""
                }`}
              >
                <SafeImage
                  src={pillar.image}
                  alt={pillar.title}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                />
              </div>
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:p-10">
                <div>
                  <p className="text-xs font-semibold tracking-[0.16em] text-gold uppercase">
                    {pillar.eyebrow}
                  </p>
                  <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
                      {pillar.title}
                    </h3>
                    <span className="text-sm font-bold text-forest tabular-nums">
                      From {formatInr(pillar.startingFromInr)}{" "}
                      <span className="text-xs font-normal text-ink-muted">
                        {pillar.rateUnit}
                      </span>
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                    {pillar.description}
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {pillar.tiers.map((tier) => (
                      <div
                        key={tier.label}
                        className="rounded-2xl border border-border-warm bg-canvas p-3.5"
                      >
                        <p className="text-xs font-bold text-ink">
                          {tier.label}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-ink-secondary">
                          {tier.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <ul className="mt-5 grid grid-cols-1 gap-2 border-t border-border-warm pt-4 text-xs text-ink-secondary sm:grid-cols-2">
                  {pillar.useCases.map((u) => (
                    <li key={u} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-gold" />
                      <span>{u}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-border-warm bg-canvas-muted/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-forest uppercase">
            Concierge Process
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
            From brief to boarding in four calm steps
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CHARTER_PROCESS_STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-border-warm bg-white p-5"
              >
                <span className="font-serif text-2xl font-bold text-gold">
                  {s.step}
                </span>
                <h3 className="mt-2 font-serif text-lg font-semibold text-ink">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Fleet, Route Benchmarks & Enquiry Form */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <CharterFleetExplorer
          defaultFilter={initialCategory ?? "ALL"}
          responseSla={settings.charter_response_sla}
          initialForm={{
            category: initialCategory ?? "PRIVATE_JET",
            originCity: first(sp.origin),
            destinationCity: first(sp.destination),
            travelDate: first(sp.date),
            vehicleOrAircraftPref: first(sp.vehicle),
          }}
        />
      </div>

      {/* FAQs */}
      <section className="border-t border-border-warm bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-semibold tracking-[0.16em] text-gold uppercase">
            Charter Essentials
          </p>
          <h2 className="mt-1 text-center font-serif text-3xl font-semibold text-ink">
            Frequently asked questions
          </h2>
          <div className="mt-8 space-y-4">
            {CHARTER_FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-border-warm bg-canvas p-5 open:bg-white"
              >
                <summary className="cursor-pointer list-none font-serif text-base font-semibold text-ink sm:text-lg">
                  {faq.question}
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
