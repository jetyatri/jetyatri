"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, MapPin, Search } from "lucide-react";
import clsx from "clsx";
import { SafeImage } from "@/components/SafeImage";
import { GUIDE_CATEGORIES } from "@/lib/config";
import type { GuideDTO } from "@/lib/types";

export function GuidesBrowser({ guides }: { guides: GuideDTO[] }) {
  const [category, setCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guides.filter((g) => {
      const catOk =
        category === "All" ||
        g.category.toLowerCase() === category.toLowerCase();
      if (!catOk) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.city.toLowerCase().includes(q) ||
        g.country.toLowerCase().includes(q) ||
        g.excerpt.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      );
    });
  }, [guides, category, query]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-border-warm bg-white p-4 md:flex-row md:items-center">
        <div className="flex flex-wrap gap-1.5">
          {GUIDE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={clsx(
                "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                category === cat
                  ? "border-forest bg-forest text-white"
                  : "border-border-warm bg-canvas text-ink-secondary hover:border-forest/40 hover:text-ink"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city or topic…"
            aria-label="Search destination guides"
            className="w-full rounded-xl border border-border-warm bg-canvas py-2 pl-9 pr-3 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((guide) => (
            <article
              key={guide.id}
              className="jy-shadow-soft group flex flex-col overflow-hidden rounded-2xl border border-border-warm bg-white transition-all hover:-translate-y-0.5 hover:border-border-strong"
            >
              <Link
                href={`/guides/${guide.slug}`}
                className="relative block aspect-[16/10] w-full overflow-hidden"
              >
                <SafeImage
                  src={guide.coverImage}
                  alt={guide.title}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-forest-deep backdrop-blur-sm">
                  {guide.category}
                </span>
              </Link>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-3 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1 font-medium text-terracotta">
                    <MapPin className="h-3.5 w-3.5" />
                    {guide.city}, {guide.country}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {guide.readTimeMinutes} min read
                  </span>
                </div>

                <h2 className="mt-2 font-serif text-xl font-semibold leading-snug text-ink">
                  <Link
                    href={`/guides/${guide.slug}`}
                    className="transition-colors hover:text-forest"
                  >
                    {guide.title}
                  </Link>
                </h2>

                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-secondary">
                  {guide.excerpt}
                </p>

                <div className="mt-auto flex items-center justify-between border-t border-border-warm pt-4 mt-5 text-xs">
                  <span className="font-medium text-ink-muted">
                    {guide.sections.idealDuration}
                  </span>
                  <Link
                    href={`/guides/${guide.slug}`}
                    className="inline-flex items-center gap-1 font-semibold text-forest hover:underline"
                  >
                    Read guide
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border-warm bg-white px-6 py-12 text-center">
          <p className="font-serif text-xl font-semibold text-ink">
            No guides match &ldquo;{query || category}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setQuery("");
            }}
            className="mt-4 cursor-pointer rounded-full bg-forest px-5 py-2 text-xs font-semibold text-white hover:bg-forest-hover"
          >
            Show all guides
          </button>
        </div>
      )}
    </div>
  );
}
