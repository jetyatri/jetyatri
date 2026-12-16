import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms governing the use of ${SITE_CONFIG.name}'s hotel metasearch, Smart Budget Trip Planner, destination guides, and JetYatri Privé charter enquiry service.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-border-warm bg-white p-6 sm:p-10">
        <p className="text-xs font-semibold tracking-[0.16em] text-terracotta uppercase">
          Legal &amp; Trust
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-2 text-xs text-ink-muted">
          Last updated: January 2026 · {SITE_CONFIG.name}
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-secondary sm:text-base">
          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              1. Nature of the Service
            </h2>
            <p className="mt-2">
              {SITE_CONFIG.name} is an independent travel metasearch, budget
              planning, editorial, and charter-enquiry facilitation platform. We
              do not act as a hotel merchant of record, direct airline, or
              aircraft operator. All hotel bookings are completed directly on
              third-party partner websites.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              2. Hotel Prices, Taxes &amp; Availability
            </h2>
            <p className="mt-2">
              Nightly INR (₹) rates, room inclusions, and cancellation badges
              are displayed for comparison purposes and may change rapidly based
              on travel dates, occupancy, currency fluctuations, and inventory.
              Always verify the final total—including GST, resort fees, or local
              municipal levies—on the partner’s checkout page before paying.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              3. Smart Budget Trip Planner Estimates
            </h2>
            <p className="mt-2">
              Budget breakdowns and sample itineraries are indicative planning
              aids and exclude intercity flights, visas, and travel insurance
              unless stated otherwise. Travellers remain responsible for
              verifying entry requirements, permits, weather advisories, and
              attraction hours.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              4. JetYatri Privé Charter Enquiries
            </h2>
            <p className="mt-2">
              Submitting a charter enquiry does not constitute a confirmed
              booking or binding contract. Indicative hourly and sector rates
              are non-binding estimates. Actual flights and ground transfers are
              operated by licensed, vetted third-party operators (including
              DGCA-approved NSOP holders for Indian aviation) under separate
              written charter agreements, slot clearances, and weather/safety
              regulations.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              5. Acceptable Use &amp; Limitation of Liability
            </h2>
            <p className="mt-2">
              You agree not to scrape, overload, or submit fraudulent enquiries
              through our APIs or forms. To the fullest extent permitted by
              applicable law, {SITE_CONFIG.name} is not liable for indirect
              losses, partner booking disputes, cancellations, or delays
              resulting from third-party travel providers.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              6. Contact
            </h2>
            <p className="mt-2">
              Questions regarding these terms may be directed to{" "}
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
