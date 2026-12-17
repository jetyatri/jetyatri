"use client";

import { useState } from "react";
import { ArrowUpRight, Loader2 } from "lucide-react";
import clsx from "clsx";
import { isSafeHttpUrl } from "@/lib/format";

interface DealButtonProps {
  hotelSlug: string;
  hotelName: string;
  city: string;
  partnerName: string;
  targetUrl: string;
  subId?: string;
  label?: string;
  variant?: "primary" | "secondary" | "terracotta" | "compact";
  className?: string;
}

export function DealButton({
  hotelSlug,
  hotelName,
  city,
  partnerName,
  targetUrl,
  subId,
  label = "View Deal",
  variant = "primary",
  className,
}: DealButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    if (loading) return;
    setLoading(true);

    // Open a blank tab synchronously on user gesture and sever opener immediately
    // so we can assign the verified tracked partner URL without leaving a blank tab.
    const popup = window.open("", "_blank");
    if (popup) {
      popup.opener = null;
    }

    let destination = isSafeHttpUrl(targetUrl)
      ? targetUrl
      : "https://www.booking.com";

    try {
      const res = await fetch("/api/track-click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelSlug,
          hotelName,
          city,
          partnerName,
          targetUrl: destination,
          subId: subId || `jy_${hotelSlug.slice(0, 20)}`,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean;
          redirectUrl?: string;
        };
        if (data.redirectUrl && isSafeHttpUrl(data.redirectUrl)) {
          destination = data.redirectUrl;
        }
      }
    } catch (err) {
      console.warn("Click tracking fallback triggered:", err);
    } finally {
      setLoading(false);
    }

    if (popup && !popup.closed) {
      popup.location.href = destination;
    } else {
      window.location.assign(destination); // popup blocked: use this tab
    }
  }

  const styles = {
    primary:
      "bg-forest text-white hover:bg-forest-hover px-4 py-2.5 text-sm font-semibold rounded-xl",
    terracotta:
      "bg-terracotta text-white hover:bg-terracotta-hover px-4 py-2.5 text-sm font-semibold rounded-xl",
    secondary:
      "border border-border-strong bg-white text-ink hover:border-forest hover:text-forest px-3.5 py-2 text-xs font-semibold rounded-xl",
    compact:
      "bg-forest-soft text-forest hover:bg-forest hover:text-white px-2.5 py-1.5 text-xs font-semibold rounded-lg",
  }[variant];

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      aria-label={`${label} on ${partnerName} for ${hotelName}`}
      className={clsx(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap transition-colors disabled:cursor-wait disabled:opacity-70",
        styles,
        className
      )}
    >
      {loading ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Opening…
        </>
      ) : (
        <>
          <span>{label}</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
        </>
      )}
    </button>
  );
}
