import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Compass,
  IndianRupee,
  MapPin,
  Plane,
} from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { HotelCard } from "@/components/HotelCard";
import { JsonLd } from "@/components/JsonLd";
import { SafeImage } from "@/components/SafeImage";
import { SITE_CONFIG } from "@/lib/config";
import { formatDateReadable, formatInr, slugify } from "@/lib/format";
import { getGuideBySlug, getPublishedGuides } from "@/lib/guides";
import { searchHotels } from "@/lib/hotels";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = await getGuideBySlug(slug);
  if (!guide) return { title: "Guide Not Found" };

  return {
    title: guide.metaTitle.replace(/\s*\|\s*JetYatri$/i, ""),
    description: guide.metaDescription,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      type: "article",
      title: guide.metaTitle,
      description: guide.metaDescription,
      url: `${SITE_CONFIG.siteUrl}/guides/${guide.slug}`,
      publishedTime: guide.createdAt,
      modifiedTime: guide.updatedAt,
      images: [{ url: guide.coverImage, alt: guide.title }],
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = await getGuideBySlug(slug);
  if (!guide) notFound();

  const [relatedHotelsRes, allGuides, settings] = await Promise.all([
    searchHotels({ city: guide.city, limit: 3 }),
    getPublishedGuides({ limit: 4 }),
    getSiteSettings(),
  ]);

  const relatedHotels =
    relatedHotelsRes.hotels.length > 0
      ? relatedHotelsRes.hotels
      : (await searchHotels({ featured: true, limit: 3 })).hotels;

  const moreGuides = allGuides.filter((g) => g.slug !== guide.slug).slice(0, 3);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.metaDescription,
    image: guide.coverImage.startsWith("http")
      ? guide.coverImage
      : `${SITE_CONFIG.siteUrl}${guide.coverImage}`,
    datePublished: guide.createdAt,
    dateModified: guide.updatedAt,
    author: {
      "@type": "Organization",
      name: `${SITE_CONFIG.name} Editorial`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
    },
    mainEntityOfPage: `${SITE_CONFIG.siteUrl}/guides/${guide.slug}`,
  };

  return (
    <article className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd data={articleJsonLd} />

      <div className="mx-auto max-w-4xl">
        <Link
          href="/guides"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All destination guides
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
          <span className="rounded-full bg-terracotta-soft px-3 py-1 font-semibold text-terracotta">
            {guide.category}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-ink-secondary">
            <MapPin className="h-3.5 w-3.5 text-forest" />
            {guide.city}, {guide.country}
          </span>
          <span className="inline-flex items-center gap-1 text-ink-muted">
            <Clock className="h-3.5 w-3.5" />
            {guide.readTimeMinutes} min read
          </span>
          <span className="text-ink-muted">
            Updated {formatDateReadable(guide.updatedAt)}
          </span>
        </div>

        <h1 className="mt-4 font-serif text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
          {guide.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
          {guide.excerpt}
        </p>
      </div>

      {/* Cover Image */}
      <div className="relative mx-auto mt-8 aspect-[16/9] max-w-5xl overflow-hidden rounded-3xl border border-border-warm">
        <SafeImage
          src={guide.coverImage}
          alt={guide.title}
          priority
          sizes="(max-width: 1024px) 100vw, 1024px"
        />
      </div>

      {/* Quick Fact Strip */}
      <div className="mx-auto mt-8 grid max-w-5xl grid-cols-1 gap-4 rounded-2xl border border-border-warm bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            <Calendar className="h-3.5 w-3.5 text-forest" />
            Best Time to Visit
          </p>
          <p className="mt-1 text-xs font-semibold leading-snug text-ink sm:text-sm">
            {guide.sections.bestTimeToVisit}
          </p>
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            <Clock className="h-3.5 w-3.5 text-forest" />
            Ideal Duration
          </p>
          <p className="mt-1 text-xs font-semibold text-ink sm:text-sm">
            {guide.sections.idealDuration}
          </p>
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            <IndianRupee className="h-3.5 w-3.5 text-terracotta" />
            Daily Budget Range
          </p>
          <p className="mt-1 text-xs font-semibold text-ink tabular-nums sm:text-sm">
            {guide.sections.dailyBudgetRange}
          </p>
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            <Plane className="h-3.5 w-3.5 text-gold" />
            Getting There
          </p>
          <p className="mt-1 text-xs leading-snug text-ink-secondary">
            {guide.sections.gettingThere}
          </p>
        </div>
      </div>

      {/* Article Body + Sidebar */}
      <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <p className="font-serif text-lg leading-relaxed text-ink sm:text-xl">
            {guide.contentMarkdown}
          </p>

          {guide.sections.sections.map((sec, idx) => (
            <section
              key={`${sec.heading}-${idx}`}
              className="rounded-2xl border border-border-warm bg-white p-6"
            >
              <h2 className="font-serif text-2xl font-semibold text-ink">
                {sec.heading}
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-secondary sm:text-base">
                {sec.body}
              </p>
              {sec.tips && sec.tips.length > 0 && (
                <ul className="mt-4 space-y-2 rounded-xl bg-forest-soft/60 p-4 text-xs text-forest-deep sm:text-sm">
                  {sec.tips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* Sample Itinerary */}
          {guide.sections.sampleItinerary.length > 0 && (
            <section className="rounded-2xl border border-border-warm bg-white p-6">
              <h2 className="font-serif text-2xl font-semibold text-ink">
                Sample Itinerary &amp; Daily INR Spend
              </h2>
              <div className="mt-4 space-y-3">
                {guide.sections.sampleItinerary.map((d) => (
                  <div
                    key={d.day}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-border-warm bg-canvas p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-forest text-xs font-bold text-white">
                        D{d.day}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-ink">
                          {d.title}
                        </h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                          {d.summary}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-forest tabular-nums sm:text-right">
                      ~{formatInr(d.estimatedSpendInr)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Budget Tips */}
          {guide.sections.budgetTips.length > 0 && (
            <section className="rounded-2xl border border-gold/35 bg-gold-soft/65 p-6">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Smart INR Budgeting Tips
              </h2>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-secondary">
                {guide.sections.budgetTips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <AdSlot placement="guide" settings={settings} />
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <div className="sticky top-[92px] space-y-5">
            <div className="rounded-2xl border border-border-warm bg-white p-5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest uppercase">
                <Compass className="h-4 w-4" />
                Plan This Trip
              </p>
              <h3 className="mt-1.5 font-serif text-lg font-semibold text-ink">
                Customize your {guide.city} budget
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                Plug in your own dates, guests, and INR budget to match stays
                and export a shareable itinerary.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <Link
                  href={`/planner?destination=${encodeURIComponent(guide.city)}`}
                  className="rounded-xl bg-forest px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-forest-hover"
                >
                  Open Budget Planner
                </Link>
                <Link
                  href={`/hotels/${slugify(guide.city)}`}
                  className="rounded-xl border border-border-strong bg-canvas px-4 py-2.5 text-center text-xs font-semibold text-ink hover:border-forest hover:text-forest"
                >
                  Compare {guide.city} Hotels
                </Link>
              </div>
            </div>

            {moreGuides.length > 0 && (
              <div className="rounded-2xl border border-border-warm bg-white p-5">
                <h3 className="font-serif text-base font-semibold text-ink">
                  More from the Journal
                </h3>
                <ul className="mt-3 divide-y divide-border-warm">
                  {moreGuides.map((g) => (
                    <li key={g.id} className="py-2.5 first:pt-0 last:pb-0">
                      <Link
                        href={`/guides/${g.slug}`}
                        className="group block"
                      >
                        <p className="text-[10px] font-semibold text-terracotta uppercase">
                          {g.city} · {g.category}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold leading-snug text-ink group-hover:text-forest">
                          {g.title}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Related Hotels */}
      {relatedHotels.length > 0 && (
        <section className="mt-16 border-t border-border-warm pt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-forest uppercase">
                Where to Stay
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
                Compare stays for your {guide.city} trip
              </h2>
            </div>
            <Link
              href={`/hotels/${slugify(guide.city)}`}
              className="text-sm font-semibold text-forest hover:underline"
            >
              See all {guide.city} deals →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedHotels.map((hotel) => (
              <HotelCard
                key={hotel.id}
                hotel={hotel}
                layout="grid"
                subIdPrefix="guide"
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
