import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_CONFIG.name} collects, uses, stores, and protects your personal information across hotel comparisons, trip planning, and VIP charter enquiries.`,
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-border-warm bg-white p-6 sm:p-10">
        <p className="text-xs font-semibold tracking-[0.16em] text-terracotta uppercase">
          Legal &amp; Trust
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-ink-muted">
          Effective Date: January 2026 · {SITE_CONFIG.name} ({SITE_CONFIG.siteUrl})
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-secondary sm:text-base">
          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              1. Overview
            </h2>
            <p className="mt-2">
              {SITE_CONFIG.name} respects your privacy and is committed to
              handling personal data transparently in alignment with India’s
              Digital Personal Data Protection Act, 2023 (DPDP Act) and
              applicable international privacy principles.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              2. Information We Collect
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong className="text-ink">Charter Enquiries:</strong> Name,
                email address, phone number, travel route, dates, passenger
                count, vehicle/aircraft preference, optional budget, and notes
                submitted through JetYatri Privé forms.
              </li>
              <li>
                <strong className="text-ink">Contact Messages:</strong> Name,
                email, optional phone number, subject, and message body.
              </li>
              <li>
                <strong className="text-ink">Outbound Deal Clicks:</strong>{" "}
                When you click &ldquo;View Deal&rdquo;, we log the hotel slug,
                city, partner name, tracking sub-ID, timestamp, and browser
                user-agent to measure affiliate referrals and prevent abuse. We
                do not collect your payment card or booking checkout credentials.
              </li>
              <li>
                <strong className="text-ink">Cookies &amp; Advertising:</strong>{" "}
                We use a strictly necessary, HTTP-only signed session cookie
                solely for authenticated administrators. If Google AdSense is
                enabled, third-party vendors may use cookies to serve ads based
                on prior visits in accordance with Google’s advertising
                policies.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              3. How We Use Your Information
            </h2>
            <p className="mt-2">
              We use submitted information strictly to prepare and coordinate
              private charter quotes with vetted operators, respond to support
              requests, maintain service security (including rate limiting), and
              understand which destinations and booking partners are most
              helpful to travellers. We never sell your personal contact details
              to data brokers.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              4. Third-Party Booking Partners
            </h2>
            <p className="mt-2">
              When you navigate to an external booking partner (such as Agoda,
              Booking.com, Trip.com, or MakeMyTrip Partner) via Travelpayouts
              or direct partner links, your subsequent browsing and reservation
              are governed by that partner’s own privacy policy and terms.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-ink">
              5. Data Retention, Security &amp; Your Rights
            </h2>
            <p className="mt-2">
              Records are stored in access-controlled PostgreSQL databases with
              server-side validation and encrypted transport in production. You
              may request access to, correction of, or deletion of your charter
              enquiry or contact message at any time by emailing{" "}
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
