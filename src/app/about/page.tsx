import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeIndianRupee,
  Compass,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { SafeImage } from "@/components/SafeImage";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "About JetYatri",
  description:
    "Learn how JetYatri combines transparent INR hotel price comparison, smart budget trip planning, and bespoke VIP charter concierge for Indian and international travellers.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold tracking-[0.16em] text-terracotta uppercase">
            About {SITE_CONFIG.name}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold leading-tight text-ink sm:text-5xl">
            {SITE_CONFIG.tagline}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary">
            Modern Indian travellers plan with both discernment and range: a
            smartly priced ₹3,000 Munnar homestay one month, a curated Jaipur
            heritage haveli the next, and a private helicopter yatra or
            chauffeur-driven wedding fleet for life’s milestone moments.
          </p>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            JetYatri brings those three worlds under one calm, clutter-free roof
            — grounded in true Indian Rupee (₹) formatting, transparent
            multi-OTA rate comparisons, honest destination guides, and a human
            concierge desk reachable directly at{" "}
            <a
              href={`mailto:${SITE_CONFIG.supportEmail}`}
              className="font-semibold text-forest underline"
            >
              {SITE_CONFIG.supportEmail}
            </a>
            .
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/hotels"
              className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-hover"
            >
              Compare Stays <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/prive"
              className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-gold-soft px-5 py-2.5 text-sm font-semibold text-forest-deep hover:bg-gold/20"
            >
              Explore JetYatri Privé
            </Link>
          </div>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border-warm lg:col-span-5">
          <SafeImage
            src="/images/hotel-jaipur.jpg"
            alt="Restored heritage courtyard in Jaipur"
            sizes="(max-width: 1024px) 100vw, 40vw"
            priority
          />
        </div>
      </div>

      <section className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: BadgeIndianRupee,
            title: "Zero Markup Metasearch",
            body: "We never inflate room tariffs. You compare partner rates side-by-side and book directly with your chosen OTA.",
          },
          {
            icon: Compass,
            title: "Realistic INR Planning",
            body: "Our Smart Budget Trip Planner models accommodation, dining, local transit, activities, and buffer using real Indian travel ratios.",
          },
          {
            icon: Sparkles,
            title: "Discreet Privé Concierge",
            body: "Every private jet, helicopter, and luxury car enquiry receives curated, itemized quotes from vetted operators.",
          },
          {
            icon: ShieldCheck,
            title: "Editorial Independence",
            body: "Our guides and lowest-price highlights are never paid placements. Affiliate relationships are disclosed plainly.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-border-warm bg-white p-6"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-soft text-forest">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-serif text-lg font-semibold text-ink">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {item.body}
              </p>
            </div>
          );
        })}
      </section>

      <section className="mt-16 rounded-3xl border border-border-warm bg-forest-deep p-8 text-white sm:p-10">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-gold-light uppercase">
              Connect With Us
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold sm:text-3xl">
              Partnerships, hotel listings &amp; VIP enquiries
            </h2>
            <p className="mt-2 max-w-xl text-sm text-white/75">
              Reach our editorial, partnerships, and charter concierge team
              directly by email or via our contact page.
            </p>
          </div>
          <CopyEmailButton email={SITE_CONFIG.supportEmail} variant="dark" />
        </div>
      </section>
    </div>
  );
}
