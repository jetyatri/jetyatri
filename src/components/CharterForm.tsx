"use client";

import { useState } from "react";
import {
  Car,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Loader2,
  Plane,
  Printer,
  Send,
} from "lucide-react";
import clsx from "clsx";
import { SITE_CONFIG } from "@/lib/config";
import { CHARTER_FLEET } from "@/lib/charter-fleet";
import {
  charterCategoryLabel,
  formatDateReadable,
  formatInr,
  getFutureDateIso,
} from "@/lib/format";
import type { CharterCategoryValue } from "@/lib/types";

export interface CharterFormInitial {
  category?: CharterCategoryValue;
  originCity?: string;
  destinationCity?: string;
  travelDate?: string;
  vehicleOrAircraftPref?: string;
}

interface CharterReceipt {
  id: string;
  referenceCode: string;
  category: CharterCategoryValue;
  originCity: string;
  destinationCity: string;
  travelDate: string;
  returnDate: string | null;
  passengers: number;
  vehicleOrAircraftPref: string | null;
  estimatedBudgetInr: number | null;
  fullName: string;
  email: string;
  status: string;
  createdAt: string;
}

interface CharterFormProps {
  initial?: CharterFormInitial;
  selectedPref?: {
    category: CharterCategoryValue;
    vehicleName: string;
    origin?: string;
    destination?: string;
    nonce: number;
  } | null;
  responseSla?: string;
}

export function CharterForm({
  initial,
  selectedPref,
  responseSla = "Within 45 minutes (24×7 Aviation Desk)",
}: CharterFormProps) {
  const [category, setCategory] = useState<CharterCategoryValue>(
    initial?.category ?? "PRIVATE_JET"
  );
  const [originCity, setOriginCity] = useState(initial?.originCity ?? "");
  const [destinationCity, setDestinationCity] = useState(
    initial?.destinationCity ?? ""
  );
  const [travelDate, setTravelDate] = useState(
    initial?.travelDate || getFutureDateIso(14)
  );
  const [returnDate, setReturnDate] = useState("");
  const [passengers, setPassengers] = useState(4);
  const [vehicleOrAircraftPref, setVehicleOrAircraftPref] = useState(
    initial?.vehicleOrAircraftPref ?? ""
  );
  const [estimatedBudgetInr, setEstimatedBudgetInr] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [receipt, setReceipt] = useState<CharterReceipt | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [appliedNonce, setAppliedNonce] = useState<number | null>(null);

  if (selectedPref && selectedPref.nonce !== appliedNonce) {
    setAppliedNonce(selectedPref.nonce);
    setCategory(selectedPref.category);
    setVehicleOrAircraftPref(selectedPref.vehicleName);
    if (selectedPref.origin) setOriginCity(selectedPref.origin);
    if (selectedPref.destination) setDestinationCity(selectedPref.destination);
    setReceipt(null);
  }

  const fleetOptions = CHARTER_FLEET.filter((f) => f.category === category);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    if (returnDate && returnDate < travelDate) {
      setFieldErrors({
        returnDate: ["Return date cannot be earlier than departure date."],
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/charter-enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          originCity,
          destinationCity,
          travelDate,
          returnDate: returnDate || null,
          passengers,
          vehicleOrAircraftPref: vehicleOrAircraftPref || null,
          estimatedBudgetInr: estimatedBudgetInr
            ? Number(estimatedBudgetInr)
            : null,
          fullName,
          email,
          phone,
          notes: notes || null,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        enquiry?: CharterReceipt;
        error?: string;
        issues?: Record<string, string[]>;
      };

      if (!res.ok || !data.ok || !data.enquiry) {
        setError(data.error || "Please verify your details and try again.");
        if (data.issues) setFieldErrors(data.issues);
        return;
      }

      setReceipt(data.enquiry);
    } catch {
      setError(
        `Network error while submitting. Please email ${SITE_CONFIG.charterEmail} directly.`
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function copyRef(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 2200);
    } catch {
      setCopiedRef(false);
    }
  }

  if (receipt) {
    return (
      <div className="rounded-3xl border border-gold/45 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-warm pb-5">
          <div className="flex items-start gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-forest text-gold-light">
              <CheckCircle2 className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-gold uppercase">
                Enquiry Registered · {receipt.status}
              </p>
              <h3 className="mt-0.5 font-serif text-2xl font-semibold text-ink">
                Thank you, {receipt.fullName}
              </h3>
              <p className="mt-1 text-sm text-ink-secondary">
                Your bespoke charter request is with the JetYatri Privé desk.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-gold/40 bg-gold-soft px-4 py-3 text-left sm:text-right">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-ink-muted uppercase">
              Reference ID
            </p>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="font-mono text-lg font-bold text-forest-deep">
                {receipt.referenceCode}
              </span>
              <button
                type="button"
                onClick={() => copyRef(receipt.referenceCode)}
                aria-label="Copy reference code"
                className="cursor-pointer rounded-lg bg-white p-1.5 text-forest hover:bg-forest hover:text-white"
              >
                {copiedRef ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-4 rounded-2xl bg-canvas p-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-xs font-medium text-ink-muted">Category</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {charterCategoryLabel(receipt.category)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-ink-muted">Route</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {receipt.originCity} → {receipt.destinationCity}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-ink-muted">Travel Date</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {formatDateReadable(receipt.travelDate)}
              {receipt.returnDate
                ? ` – ${formatDateReadable(receipt.returnDate)}`
                : " (One-way)"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-ink-muted">Passengers</dt>
            <dd className="mt-0.5 font-semibold text-ink tabular-nums">
              {receipt.passengers}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-ink-muted">
              Preferred Aircraft / Vehicle
            </dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {receipt.vehicleOrAircraftPref || "Concierge recommendation"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-ink-muted">
              Estimated Budget
            </dt>
            <dd className="mt-0.5 font-semibold text-ink tabular-nums">
              {receipt.estimatedBudgetInr
                ? formatInr(receipt.estimatedBudgetInr)
                : "Flexible / Open"}
            </dd>
          </div>
        </dl>

        <div className="mt-5 rounded-2xl border border-forest/15 bg-forest-soft/70 p-4 text-sm text-forest-deep">
          <p className="font-semibold">What happens next</p>
          <ol className="mt-2 list-inside list-decimal space-y-1 text-xs leading-relaxed text-ink-secondary">
            <li>
              Our concierge verifies live aircraft/vehicle availability and
              airport or helipad slots ({responseSla}).
            </li>
            <li>
              We send 2–3 itemized INR quotes (with cabin photos, operator
              details, and GST breakdown) to{" "}
              <strong className="text-ink">{receipt.email}</strong>.
            </li>
            <li>
              For urgent departures, email{" "}
              <a
                href={`mailto:${SITE_CONFIG.charterEmail}?subject=${encodeURIComponent(`Urgent Charter ${receipt.referenceCode}`)}`}
                className="font-semibold text-forest underline"
              >
                {SITE_CONFIG.charterEmail}
              </a>{" "}
              quoting <strong className="font-mono">{receipt.referenceCode}</strong>.
            </li>
          </ol>
        </div>

        <div className="no-print mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-strong bg-white px-4 py-2.5 text-xs font-semibold text-ink hover:bg-canvas-muted"
          >
            <Printer className="h-4 w-4" />
            Print / Save Receipt
          </button>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              setNotes("");
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-white hover:bg-forest-hover"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="jy-shadow-soft rounded-3xl border border-border-warm bg-white p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm pb-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-gold uppercase">
            Complimentary · No-Obligation Quote
          </p>
          <h3 className="mt-0.5 font-serif text-2xl font-semibold text-ink">
            Request a Bespoke Charter Quote
          </h3>
        </div>
        <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold text-forest-deep">
          {responseSla}
        </span>
      </div>

      {/* Category Picker */}
      <div className="mt-5">
        <span className="mb-2 block text-xs font-semibold tracking-wide text-ink-secondary uppercase">
          Select Service Pillar
        </span>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {(
            [
              {
                id: "PRIVATE_JET",
                label: "Private Jet",
                sub: "Light, Midsize & Heavy",
                icon: Plane,
              },
              {
                id: "HELICOPTER",
                label: "Helicopter",
                sub: "Yatra, Scenic & VIP",
                icon: Compass,
              },
              {
                id: "LUXURY_CAR",
                label: "Luxury Car",
                sub: "Sedans, SUVs & Wedding",
                icon: Car,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setCategory(item.id);
                  setVehicleOrAircraftPref("");
                }}
                className={clsx(
                  "flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left transition-all",
                  active
                    ? "border-gold bg-forest-deep text-white shadow-sm"
                    : "border-border-warm bg-canvas text-ink hover:border-gold/50"
                )}
              >
                <span
                  className={clsx(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                    active
                      ? "bg-white/10 text-gold-light"
                      : "bg-white text-gold"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">
                    {item.label}
                  </span>
                  <span
                    className={clsx(
                      "block text-[11px]",
                      active ? "text-white/70" : "text-ink-muted"
                    )}
                  >
                    {item.sub}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-terracotta/40 bg-terracotta-soft px-4 py-3 text-sm font-medium text-terracotta"
        >
          {error}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Origin City / Airport *
          </span>
          <input
            type="text"
            required
            value={originCity}
            onChange={(e) => setOriginCity(e.target.value)}
            placeholder="e.g. Mumbai (BOM / Juhu)"
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
          {fieldErrors.originCity && (
            <span className="mt-1 block text-xs text-terracotta">
              {fieldErrors.originCity[0]}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Destination City / Venue *
          </span>
          <input
            type="text"
            required
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            placeholder="e.g. Udaipur, Goa, Kedarnath, Dubai"
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
          {fieldErrors.destinationCity && (
            <span className="mt-1 block text-xs text-terracotta">
              {fieldErrors.destinationCity[0]}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Departure / Service Date *
          </span>
          <input
            type="date"
            required
            value={travelDate}
            onChange={(e) => setTravelDate(e.target.value)}
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
          {fieldErrors.travelDate && (
            <span className="mt-1 block text-xs text-terracotta">
              {fieldErrors.travelDate[0]}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Return Date (optional)
          </span>
          <input
            type="date"
            min={travelDate || undefined}
            value={returnDate}
            onChange={(e) => setReturnDate(e.target.value)}
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
          {fieldErrors.returnDate && (
            <span className="mt-1 block text-xs text-terracotta">
              {fieldErrors.returnDate[0]}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Passengers *
          </span>
          <input
            type="number"
            min={1}
            max={60}
            required
            value={passengers}
            onChange={(e) => setPassengers(Math.max(1, Number(e.target.value) || 1))}
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink tabular-nums focus:border-forest focus:bg-white focus:outline-none"
          />
          {fieldErrors.passengers && (
            <span className="mt-1 block text-xs text-terracotta">
              {fieldErrors.passengers[0]}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Preferred Aircraft / Vehicle
          </span>
          <select
            value={vehicleOrAircraftPref}
            onChange={(e) => setVehicleOrAircraftPref(e.target.value)}
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          >
            <option value="">Open to concierge recommendation</option>
            {fleetOptions.map((f) => (
              <option key={f.id} value={f.name}>
                {f.name} ({f.tier})
              </option>
            ))}
            {vehicleOrAircraftPref &&
              !fleetOptions.some((f) => f.name === vehicleOrAircraftPref) && (
                <option value={vehicleOrAircraftPref}>
                  {vehicleOrAircraftPref}
                </option>
              )}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Estimated Budget in ₹ INR (optional)
          </span>
          <input
            type="number"
            min={5000}
            step={5000}
            value={estimatedBudgetInr}
            onChange={(e) => setEstimatedBudgetInr(e.target.value)}
            placeholder="e.g. 850000"
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink tabular-nums focus:border-forest focus:bg-white focus:outline-none"
          />
          {fieldErrors.estimatedBudgetInr && (
            <span className="mt-1 block text-xs text-terracotta">
              {fieldErrors.estimatedBudgetInr[0]}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Full Name *
          </span>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
          {fieldErrors.fullName && (
            <span className="mt-1 block text-xs text-terracotta">
              {fieldErrors.fullName[0]}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Email Address *
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
          {fieldErrors.email && (
            <span className="mt-1 block text-xs text-terracotta">
              {fieldErrors.email[0]}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Phone / WhatsApp *
          </span>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98200 00000"
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
          {fieldErrors.phone && (
            <span className="mt-1 block text-xs text-terracotta">
              {fieldErrors.phone[0]}
            </span>
          )}
        </label>

        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Special Requests, Luggage, Catering or Multi-Leg Notes
          </span>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Preferred departure window, pets, VIP darshan, wedding convoy count, dietary preferences, or flexible empty-leg dates…"
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
        </label>
      </div>

      <div className="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-xs text-ink-muted">
          Strictly confidential. Or email{" "}
          <a
            href={`mailto:${SITE_CONFIG.charterEmail}`}
            className="font-semibold text-forest underline-offset-2 hover:underline"
          >
            {SITE_CONFIG.charterEmail}
          </a>{" "}
          directly.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-forest px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-hover disabled:cursor-wait disabled:opacity-70 sm:w-auto"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting Enquiry…
            </>
          ) : (
            <>
              <Send className="h-4 w-4 text-gold-light" />
              Submit VIP Enquiry
            </>
          )}
        </button>
      </div>
    </form>
  );
}
