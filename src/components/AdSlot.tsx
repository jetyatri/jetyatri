"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight, Plane } from "lucide-react";
import clsx from "clsx";
import type { SiteSettingsMap } from "@/lib/types";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotProps {
  placement: "home" | "guide";
  settings: SiteSettingsMap;
  className?: string;
}

export function AdSlot({ placement, settings, className }: AdSlotProps) {
  const globalEnabled = settings.ads_enabled === "true";
  const slotEnabled =
    placement === "home"
      ? settings.ads_home_enabled === "true"
      : settings.ads_guides_enabled === "true";

  const publisherId = settings.adsense_publisher_id.trim();
  const slotId =
    placement === "home"
      ? settings.adsense_slot_home.trim()
      : settings.adsense_slot_guide.trim();
  const hasLiveAdSense =
    globalEnabled &&
    slotEnabled &&
    publisherId.startsWith("ca-pub-") &&
    slotId.length > 0;

  useEffect(() => {
    if (!hasLiveAdSense) return;
    const scriptId = "jetyatri-adsense-script";
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.async = true;
      script.crossOrigin = "anonymous";
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(publisherId)}`;
      document.head.appendChild(script);
    }
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.warn("AdSense slot initialization skipped:", err);
    }
  }, [hasLiveAdSense, publisherId, slotId]);

  if (!globalEnabled || !slotEnabled) {
    return null;
  }

  if (hasLiveAdSense) {
    return (
      <aside
        aria-label="Sponsored advertisement"
        className={clsx(
          "overflow-hidden rounded-2xl border border-border-warm bg-white p-4 text-center",
          className
        )}
      >
        <p className="mb-2 text-[10px] font-semibold tracking-[0.16em] text-ink-muted uppercase">
          Advertisement
        </p>
        <ins
          className="adsbygoogle block"
          style={{ display: "block" }}
          data-ad-client={publisherId}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </aside>
    );
  }

  return (
    <aside
      aria-label="Featured partner spotlight"
      className={clsx(
        "relative overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-r from-gold-soft via-white to-forest-soft px-5 py-5 sm:px-7",
        className
      )}
    >
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest text-gold-light">
            <Plane className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold tracking-[0.16em] text-gold uppercase">
              Sponsored · JetYatri Partner Spotlight
            </p>
            <p className="mt-0.5 font-serif text-base font-semibold text-ink sm:text-lg">
              {placement === "home"
                ? "Planning a destination wedding or executive retreat?"
                : "Skip the 6-hour highway drive on your next escape."}
            </p>
            <p className="mt-0.5 text-xs text-ink-secondary sm:text-sm">
              {placement === "home"
                ? "Bundle multi-room heritage stays with private jets, helicopters, or chauffeur-driven Mercedes & Range Rover fleets."
                : "Compare private jet, Char Dham helicopter, and luxury SUV transfers tailored to your exact travel dates."}
            </p>
          </div>
        </div>
        <Link
          href={placement === "home" ? "/prive" : "/charters"}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-forest px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-forest-hover sm:text-sm"
        >
          Request a Quote
          <ArrowUpRight className="h-4 w-4 text-gold-light" />
        </Link>
      </div>
    </aside>
  );
}
