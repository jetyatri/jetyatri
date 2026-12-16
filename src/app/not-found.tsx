import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-soft text-forest">
        <Compass className="h-7 w-7" />
      </span>
      <p className="mt-5 text-xs font-semibold tracking-[0.16em] text-terracotta uppercase">
        404 · Route Not Found
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">
        This stop isn&apos;t on our itinerary.
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
        The stay, guide, or page you were looking for may have moved. Explore
        our curated hotel deals, build a fresh INR trip plan, or head back home.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-hover"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to JetYatri
        </Link>
        <Link
          href="/hotels"
          className="inline-flex items-center rounded-full border border-border-strong bg-white px-6 py-3 text-sm font-semibold text-ink hover:border-forest hover:text-forest"
        >
          Browse Hotels
        </Link>
      </div>
    </div>
  );
}
