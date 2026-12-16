import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { SITE_CONFIG } from "@/lib/config";

const FOOTER_DESTINATIONS = [
  { href: "/hotels/goa", label: "Hotels in Goa" },
  { href: "/hotels/udaipur", label: "Hotels in Udaipur" },
  { href: "/hotels/jaipur", label: "Hotels in Jaipur" },
  { href: "/hotels/manali", label: "Hotels in Manali" },
  { href: "/hotels/munnar", label: "Hotels in Munnar" },
  { href: "/hotels/rishikesh", label: "Hotels in Rishikesh" },
  { href: "/hotels/dubai", label: "Hotels in Dubai" },
  { href: "/hotels/bali", label: "Hotels in Bali" },
];

const FOOTER_EXPLORE = [
  { href: "/hotels", label: "Compare All Stays" },
  { href: "/planner", label: "Smart Budget Trip Planner" },
  { href: "/prive", label: "JetYatri Privé Concierge" },
  { href: "/charters", label: "Jets, Helicopters & Cars" },
  { href: "/guides", label: "Destination Guides" },
  { href: "/admin", label: "Admin Console" },
];

const FOOTER_COMPANY = [
  { href: "/about", label: "About JetYatri" },
  { href: "/contact", label: "Contact & Support" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/affiliate-disclosure", label: "Affiliate Disclosure" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-forest/20 bg-forest-deep text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link href="/" className="inline-block">
              <BrandLogo tone="light" showSub />
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
              {SITE_CONFIG.tagline}. Built for discerning Indian and global
              travellers to compare verified hotel rates in INR, plan realistic
              trip budgets, and arrange private aviation and chauffeur-driven
              luxury mobility.
            </p>
            <div className="mt-6">
              <p className="mb-2 text-xs font-semibold tracking-[0.14em] text-gold-light uppercase">
                Support &amp; Privé Charter Desk
              </p>
              <CopyEmailButton
                email={SITE_CONFIG.supportEmail}
                variant="dark"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="text-xs font-semibold tracking-[0.14em] text-gold-light uppercase">
                Destinations
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                {FOOTER_DESTINATIONS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-[0.14em] text-gold-light uppercase">
                Explore
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                {FOOTER_EXPLORE.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-semibold tracking-[0.14em] text-gold-light uppercase">
                Trust &amp; Legal
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                {FOOTER_COMPANY.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <p className="text-xs leading-relaxed text-white/60">
            <strong className="font-semibold text-white/80">
              Affiliate &amp; Pricing Disclosure:
            </strong>{" "}
            JetYatri is an independent travel metasearch, trip-planning, and
            charter-enquiry platform. When you click &ldquo;View Deal&rdquo; and
            complete a booking on a partner site (such as Agoda, Booking.com,
            Trip.com, or MakeMyTrip Partner), we may earn a referral commission
            at zero extra cost to you. Displayed INR rates are indicative and
            subject to live availability and applicable taxes on the partner
            checkout page.{" "}
            <Link
              href="/affiliate-disclosure"
              className="text-gold-light underline underline-offset-2 hover:text-white"
            >
              Read full disclosure
            </Link>
            .
          </p>

          <div className="mt-5 flex flex-col items-start justify-between gap-2 text-xs text-white/55 sm:flex-row sm:items-center">
            <p>
              © {year} {SITE_CONFIG.name}. All rights reserved.
            </p>
            <p>
              India-first INR (₹) · Direct enquiries:{" "}
              <a
                href={`mailto:${SITE_CONFIG.charterEmail}`}
                className="text-white/80 hover:text-white"
              >
                {SITE_CONFIG.charterEmail}
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
