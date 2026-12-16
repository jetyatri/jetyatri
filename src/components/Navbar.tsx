"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles, X } from "lucide-react";
import clsx from "clsx";
import { BrandLogo } from "@/components/BrandLogo";

const NAV_LINKS = [
  { href: "/hotels", label: "Hotels & Stays" },
  { href: "/planner", label: "Trip Planner" },
  { href: "/guides", label: "Guides" },
  { href: "/charters", label: "Charters" },
  { href: "/contact", label: "Contact" },
];

interface NavbarProps {
  announcement?: string;
  showAnnouncement?: boolean;
}

export function Navbar({ announcement, showAnnouncement = false }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const isAdmin = pathname.startsWith("/admin");
  const displayBanner =
    showAnnouncement && Boolean(announcement?.trim()) && !bannerDismissed && !isAdmin;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border-warm/90 bg-canvas/95 backdrop-blur-md">
      {displayBanner && (
        <div className="bg-forest-deep text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 text-xs sm:px-6 lg:px-8">
            <p className="truncate text-white/90">{announcement}</p>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss announcement"
              className="shrink-0 cursor-pointer rounded p-0.5 text-white/70 transition-colors hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
          onClick={() => setMobileOpen(false)}
        >
          <BrandLogo />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(`${item.href}/`)) ||
              (item.href === "/hotels" && pathname.startsWith("/hotel/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-forest-soft text-forest"
                    : "text-ink-secondary hover:bg-canvas-muted hover:text-ink"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 md:flex">
          <span className="whitespace-nowrap rounded-full border border-border-warm bg-white px-2.5 py-1 text-xs font-semibold text-ink-secondary">
            ₹ INR
          </span>
          <Link
            href="/prive"
            className={clsx(
              "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-all",
              pathname === "/prive"
                ? "border-gold bg-forest-deep text-gold-light"
                : "border-gold/45 bg-forest text-white hover:bg-forest-hover"
            )}
          >
            <Sparkles className="h-3.5 w-3.5 text-gold-light" />
            JetYatri Privé
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-white text-ink md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border-warm bg-white px-4 pb-5 pt-3 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={clsx(
                    "rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-forest-soft text-forest"
                      : "text-ink hover:bg-canvas-muted"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/prive"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-gold/40 bg-forest px-4 py-3 text-sm font-semibold text-white"
            >
              <Sparkles className="h-4 w-4 text-gold-light" />
              Explore JetYatri Privé
            </Link>
            <div className="mt-2 flex items-center justify-between border-t border-border-warm pt-3 text-xs text-ink-muted">
              <span>Currency: Indian Rupee (₹ INR)</span>
              <Link
                href="/about"
                onClick={() => setMobileOpen(false)}
                className="font-medium text-forest hover:underline"
              >
                About Us
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
