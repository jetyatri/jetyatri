import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, Sparkles } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { SITE_CONFIG } from "@/lib/config";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Concierge Support",
  description:
    "Get in touch with JetYatri for travel support, hotel listing partnerships, press, or private jet, helicopter, and luxury car charter enquiries.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.16em] text-terracotta uppercase">
          Contact JetYatri
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-ink sm:text-5xl">
          We&apos;re here to help plan every leg.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
          For existing hotel reservations, please contact the booking partner
          shown on your confirmation (Agoda, Booking.com, Trip.com, or
          MakeMyTrip). For everything else—including VIP charters, partnerships,
          and feedback—write to us below.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>

        <aside className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-border-warm bg-white p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-soft text-forest">
              <Mail className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-serif text-xl font-semibold text-ink">
              Direct Email Desk
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              General support, partnerships &amp; editorial enquiries:
            </p>
            <div className="mt-4">
              <CopyEmailButton
                email={SITE_CONFIG.supportEmail}
                variant="light"
              />
            </div>
            <div className="mt-5 flex items-center gap-2 border-t border-border-warm pt-4 text-xs text-ink-muted">
              <Clock className="h-4 w-4 text-forest" />
              <span>{settings.support_hours}</span>
            </div>
          </div>

          <div className="rounded-3xl border border-gold/45 bg-forest-deep p-6 text-white">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-gold-light uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              JetYatri Privé
            </span>
            <h2 className="mt-2 font-serif text-xl font-semibold">
              Need a Private Jet, Helicopter, or Luxury Car?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              Use our structured charter brief to receive an instant reference
              ID and itemized INR quotes ({settings.charter_response_sla}).
            </p>
            <div className="mt-4">
              <CopyEmailButton
                email={SITE_CONFIG.charterEmail}
                variant="dark"
              />
            </div>
            <Link
              href="/prive#enquire"
              className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-gold-light px-5 py-2.5 text-xs font-bold text-forest-deep hover:opacity-90"
            >
              Open VIP Charter Enquiry Form →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
