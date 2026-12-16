import type { Metadata } from "next";
import { AdSlot } from "@/components/AdSlot";
import { GuidesBrowser } from "@/components/GuidesBrowser";
import { SITE_CONFIG } from "@/lib/config";
import { getPublishedGuides } from "@/lib/guides";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Destination Guides & INR Travel Playbooks",
  description:
    "Practical, honest destination guides for Goa, Udaipur, Jaipur, Manali, Munnar, Rishikesh, Dubai, and Bali—with best seasons, INR budgets, and sample itineraries.",
  alternates: { canonical: "/guides" },
  openGraph: {
    title: `Destination Guides | ${SITE_CONFIG.name}`,
    description:
      "Grounded travel advice, realistic INR budgets, and curated itineraries for Indian and international escapes.",
    url: `${SITE_CONFIG.siteUrl}/guides`,
  },
};

export default async function GuidesPage() {
  const [guides, settings] = await Promise.all([
    getPublishedGuides(),
    getSiteSettings(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-3xl">
        <p className="text-xs font-semibold tracking-[0.16em] text-terracotta uppercase">
          The JetYatri Journal
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Destination Guides &amp; Field Notes
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
          Real seasonal advice, neighbourhood comparisons, visa checklists, and
          realistic INR budgets written for thoughtful Indian travellers.
        </p>
      </div>

      <GuidesBrowser guides={guides} />

      <AdSlot placement="guide" settings={settings} className="mt-14" />
    </div>
  );
}
