import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Affiliate Disclosure",
  description: `Full transparency on how ${SITE_CONFIG.name} earns referral commissions from travel booking partners and keeps hotel comparisons free for travellers.`,
  alternates: { canonical: "/affiliate-disclosure" },
};

export default function AffiliateDisclosurePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-border-warm bg-white p-6 sm:p-10">
        <p className="text-xs font-semibold tracking-[0.16em] text-terracotta uppercase">
          Transparency
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Affiliate &amp; Advertising Disclosure
        </h1>
        <p className="mt-2 text-xs text-ink-muted">
          How {SITE_CONFIG.name} stays free for travellers
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-secondary sm:text-base">
          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              Zero Extra Cost to You
            </h2>
            <p className="mt-2">
              {SITE_CONFIG.name} participates in travel affiliate programs,
              including Travelpayouts and partner online travel agencies such as
              Agoda, Booking.com, Trip.com, and MakeMyTrip Partner. When you
              click a &ldquo;View Deal&rdquo; or partner price button and
              complete a qualifying booking, we may earn a small referral
              commission paid by the partner—never added to your room price.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              How We Rank &amp; Highlight &ldquo;Lowest Price&rdquo;
            </h2>
            <p className="mt-2">
              Our &ldquo;Lowest Price&rdquo; badge is computed strictly by
              comparing the lowest listed INR nightly rate among available
              partner entries for a property. Partners cannot pay to be labelled
              the lowest rate when another listed partner is cheaper.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              Sponsored Placements &amp; Display Ads
            </h2>
            <p className="mt-2">
              Select pages (such as our home page and destination guides) may
              display clearly labelled &ldquo;Advertisement&rdquo; or
              &ldquo;Sponsored&rdquo; slots, including Google AdSense when
              active. Editorial recommendations and budget calculations remain
              independent of advertisers.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              Charter Concierge Facilitation
            </h2>
            <p className="mt-2">
              For JetYatri Privé enquiries (private jets, helicopters, and
              luxury cars), any coordination or brokerage fee is transparently
              incorporated into your written quote before you confirm a booking.
              Questions? Visit our{" "}
              <Link href="/contact" className="font-semibold text-forest underline">
                Contact page
              </Link>{" "}
              or email{" "}
              <a
                href={`mailto:${SITE_CONFIG.supportEmail}`}
                className="font-semibold text-forest underline"
              >
                {SITE_CONFIG.supportEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
