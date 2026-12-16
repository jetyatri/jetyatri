import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeIndianRupee,
  Clock,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { HeroSearchWidget } from "@/components/HeroSearchWidget";
import { HotelCard } from "@/components/HotelCard";
import { JsonLd } from "@/components/JsonLd";
import { PlannerPreview } from "@/components/PlannerPreview";
import { SafeImage } from "@/components/SafeImage";
import { CHARTER_PILLARS } from "@/lib/charter-fleet";
import { SITE_CONFIG } from "@/lib/config";
import { formatInr } from "@/lib/format";
import { getPublishedGuides } from "@/lib/guides";
import { getTrendingDestinations, searchHotels } from "@/lib/hotels";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
  description: SITE_CONFIG.description,
  alternates: { canonical: "/" },
};

const TRUST_ITEMS = [
  {
    icon: BadgeIndianRupee,
    title: "True INR Price Comparison",
    desc: "Compare Agoda, Booking.com, Trip.com & MakeMyTrip side-by-side with zero JetYatri markup.",
  },
  {
    icon: Compass,
    title: "Transparent Trip Budgets",
    desc: "Plan stays, dining, transport, activities, and buffer in seconds with matched hotels.",
  },
  {
    icon: Sparkles,
    title: "JetYatri Privé Desk",
    desc: "On-demand private jets, pilgrimage & VIP helicopters, and chauffeur-driven luxury cars.",
  },
  {
    icon: ShieldCheck,
    title: "Curated, High-Trust Picks",
    desc: "Handpicked heritage palaces, villas, and homestays with clear cancellation & tax notes.",
  },
];

export default async function HomePage() {
  const [destinations, featuredResult, guides, settings] = await Promise.all([
    getTrendingDestinations(),
    searchHotels({ featured: true, limit: 6 }),
    getPublishedGuides({ limit: 3 }),
    getSiteSettings(),
  ]);

  const featuredHotels =
    featuredResult.hotels.length > 0
      ? featuredResult.hotels
      : (await searchHotels({ limit: 6 })).hotels;

  const travelAgencyJsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.siteUrl,
    email: SITE_CONFIG.supportEmail,
    currenciesAccepted: "INR",
    areaServed: ["IN", "AE", "ID"],
    image: `${SITE_CONFIG.siteUrl}/images/hero-udaipur.jpg`,
    slogan: SITE_CONFIG.tagline,
  };

  return (
    <div className="bg-canvas">
      <JsonLd data={travelAgencyJsonLd} />

      {/* Hero Section */}
      <section className="relative">
        <div className="relative h-[430px] w-full overflow-hidden sm:h-[470px] lg:h-[510px]">
          <SafeImage
            src="/images/hero-udaipur.jpg"
            alt="Sun-drenched lakeside heritage palace resort in Udaipur at golden hour"
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-forest-deep/70 via-forest-deep/45 to-forest-deep/75"
          />
          <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col items-center justify-center px-4 pb-16 text-center sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-forest-deep/45 px-4 py-1.5 text-xs font-semibold tracking-[0.14em] text-gold-light uppercase backdrop-blur-sm">
              India-First Travel Metasearch &amp; VIP Concierge
            </span>
            <h1 className="mt-4 max-w-3xl font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Smart Stays, Tailored Trips &amp; Private Charters
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/88 sm:text-base lg:text-lg">
              Compare verified hotel rates across top booking partners in ₹ INR,
              build a realistic day-by-day budget, or book bespoke private
              aviation and luxury cars.
            </p>
          </div>
        </div>

        {/* Floating Multi-Tab Search Widget */}
        <div className="relative z-20 mx-auto -mt-20 max-w-7xl px-4 sm:-mt-22 sm:px-6 lg:px-8">
          <HeroSearchWidget />
        </div>
      </section>

      {/* Trust & Value Strip */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border-warm bg-white p-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6 lg:p-6">
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trending Destinations */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-terracotta uppercase">
              Explore by Destination
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Trending across India &amp; beyond
            </h2>
          </div>
          <Link
            href="/hotels"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:underline"
          >
            View all destinations
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {destinations.map((dest) => (
            <Link
              key={dest.slug}
              href={`/hotels/${dest.slug}`}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-border-warm bg-canvas-muted"
            >
              <SafeImage
                src={dest.image}
                alt={`Hotels in ${dest.city}`}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="transition-transform duration-500 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="text-[10px] font-semibold tracking-[0.12em] text-gold-light uppercase">
                  {dest.country === "India" ? dest.stateOrRegion : dest.country}
                </p>
                <h3 className="mt-0.5 font-serif text-xl font-semibold leading-tight">
                  {dest.city}
                </h3>
                <p className="mt-1 text-xs text-white/85 tabular-nums">
                  From{" "}
                  <strong className="font-bold text-white">
                    {formatInr(dest.startingPriceInr)}
                  </strong>
                  /night
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Hotels & Multi-OTA Price Comparison */}
      <section className="border-y border-border-warm bg-canvas-muted/55 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-forest uppercase">
                Multi-OTA Price Comparison
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Featured stays, lowest rate highlighted
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
                Every property compares live-indexed partner quotes in INR so
                you spot the lowest rate and savings at a glance.
              </p>
            </div>
            <Link
              href="/hotels"
              className="inline-flex items-center gap-2 rounded-full border border-forest bg-white px-5 py-2.5 text-sm font-semibold text-forest transition-colors hover:bg-forest hover:text-white"
            >
              Compare all stays
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredHotels.map((hotel) => (
              <HotelCard
                key={hotel.id}
                hotel={hotel}
                layout="grid"
                subIdPrefix="home_feat"
              />
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Smart Budget Trip Planner Preview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <PlannerPreview />
      </section>

      {/* JetYatri Privé Showcase */}
      <section className="bg-forest-deep py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-light/35 bg-white/5 px-3.5 py-1 text-xs font-semibold tracking-[0.16em] text-gold-light uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                JetYatri Privé · VIP Charter Concierge
              </span>
              <h2 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Move on your own schedule—by air and by road.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
                From brisk Mumbai–Goa light jets and Char Dham helicopter yatras
                to chauffeur-driven Maybach and Range Rover arrivals, our desk
                delivers discreet, itemized INR quotes.
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
              <CopyEmailButton
                email={SITE_CONFIG.charterEmail}
                variant="dark"
              />
              <Link
                href="/prive"
                className="inline-flex items-center gap-2 rounded-full bg-gold-light px-6 py-3 text-sm font-bold text-forest-deep transition-opacity hover:opacity-92"
              >
                Enter JetYatri Privé
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {CHARTER_PILLARS.map((pillar) => (
              <Link
                key={pillar.category}
                href={`/prive?category=${pillar.category}#fleet`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04] transition-all hover:border-gold-light/60 hover:bg-white/[0.07]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <SafeImage
                    src={pillar.image}
                    alt={pillar.title}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-transparent to-transparent"
                  />
                  <span className="absolute bottom-3 left-4 text-[11px] font-semibold tracking-[0.14em] text-gold-light uppercase">
                    {pillar.eyebrow}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-serif text-2xl font-semibold text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-gold-light/90">
                    {pillar.subtitle}
                  </p>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/70">
                    {pillar.description}
                  </p>
                  <div className="mt-auto flex items-end justify-between border-t border-white/10 pt-4 mt-5">
                    <div>
                      <p className="text-[10px] font-semibold tracking-wide text-white/55 uppercase">
                        Indicative from
                      </p>
                      <p className="font-serif text-lg font-bold text-white tabular-nums">
                        {formatInr(pillar.startingFromInr)}
                        <span className="ml-1 font-sans text-[11px] font-normal text-white/60">
                          {pillar.rateUnit}
                        </span>
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold-light group-hover:translate-x-0.5 transition-transform">
                      Explore <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Curated Destination Guides + AdSlot */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-terracotta uppercase">
              The JetYatri Journal
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Grounded guides for smarter journeys
            </h2>
          </div>
          <Link
            href="/guides"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:underline"
          >
            Read all guides
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {guides.map((guide) => (
            <article
              key={guide.id}
              className="jy-shadow-soft group flex flex-col overflow-hidden rounded-2xl border border-border-warm bg-white transition-all hover:-translate-y-0.5"
            >
              <Link
                href={`/guides/${guide.slug}`}
                className="relative block aspect-[16/10] w-full overflow-hidden"
              >
                <SafeImage
                  src={guide.coverImage}
                  alt={guide.title}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-forest-deep">
                  {guide.category}
                </span>
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-3 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1 font-medium text-terracotta">
                    <MapPin className="h-3.5 w-3.5" />
                    {guide.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {guide.readTimeMinutes} min read
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-ink">
                  <Link
                    href={`/guides/${guide.slug}`}
                    className="hover:text-forest"
                  >
                    {guide.title}
                  </Link>
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-ink-secondary">
                  {guide.excerpt}
                </p>
                <Link
                  href={`/guides/${guide.slug}`}
                  className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-forest hover:underline"
                >
                  Continue reading <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <AdSlot placement="home" settings={settings} className="mt-12" />
      </section>
    </div>
  );
}
