"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  BedDouble,
  BookOpen,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Pencil,
  Plane,
  Plus,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import clsx from "clsx";
import {
  charterCategoryLabel,
  formatDateReadable,
  formatDateTimeReadable,
  formatInr,
  propertyTypeLabel,
} from "@/lib/format";
import type {
  CharterCategoryValue,
  CharterEnquiryDTO,
  EnquiryStatusValue,
  GuideDTO,
  HotelDTO,
  PropertyTypeValue,
  SiteSettingsMap,
} from "@/lib/types";

export interface AdminClickRow {
  id: string;
  hotelSlug: string | null;
  hotelName: string | null;
  city: string | null;
  partnerName: string;
  subId: string | null;
  createdAt: string;
}

export interface AdminContactRow {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  createdAt: string;
}

interface AdminClientProps {
  adminEmail: string;
  travelpayoutsConfigured: boolean;
  totalClicks: number;
  clicksByPartner: Array<{ name: string; count: number }>;
  clicksByCity: Array<{ name: string; count: number }>;
  recentClicks: AdminClickRow[];
  recentContacts: AdminContactRow[];
  initialEnquiries: CharterEnquiryDTO[];
  initialHotels: HotelDTO[];
  initialGuides: GuideDTO[];
  initialSettings: SiteSettingsMap;
}

type AdminTab = "overview" | "enquiries" | "deals" | "guides";

const STATUS_STYLES: Record<EnquiryStatusValue, string> = {
  NEW: "bg-terracotta-soft text-terracotta border-terracotta/30",
  QUOTED: "bg-gold-soft text-forest-deep border-gold/40",
  BOOKED: "bg-forest-soft text-forest border-forest/30",
  CLOSED: "bg-canvas-muted text-ink-muted border-border-warm",
};

export function AdminClient({
  adminEmail,
  travelpayoutsConfigured,
  totalClicks,
  clicksByPartner,
  clicksByCity,
  recentClicks,
  recentContacts,
  initialEnquiries,
  initialHotels,
  initialGuides,
  initialSettings,
}: AdminClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [toast, setToast] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Enquiries state
  const [enquiries, setEnquiries] =
    useState<CharterEnquiryDTO[]>(initialEnquiries);
  const [enqCat, setEnqCat] = useState<"ALL" | CharterCategoryValue>("ALL");
  const [enqStatus, setEnqStatus] = useState<"ALL" | EnquiryStatusValue>("ALL");
  const [enqDrafts, setEnqDrafts] = useState<
    Record<string, { status: EnquiryStatusValue; adminNotes: string }>
  >(() =>
    Object.fromEntries(
      initialEnquiries.map((e) => [
        e.id,
        { status: e.status, adminNotes: e.adminNotes ?? "" },
      ])
    )
  );
  const [savingEnqId, setSavingEnqId] = useState<string | null>(null);

  // Hotels & Deals state
  const [hotels, setHotels] = useState<HotelDTO[]>(initialHotels);
  const [showNewHotel, setShowNewHotel] = useState(false);
  const [creatingHotel, setCreatingHotel] = useState(false);
  const [newHotel, setNewHotel] = useState({
    name: "",
    city: "Goa",
    stateOrRegion: "Goa",
    country: "India",
    starRating: 4,
    guestRating: 8.9,
    propertyType: "BOUTIQUE_HOTEL" as PropertyTypeValue,
    shortDescription: "",
    description: "",
    address: "",
    amenities: "Swimming Pool, Free Wi-Fi, Free Breakfast, Restaurant",
    image: "/images/hotel-goa.jpg",
    featured: false,
    partnerName: "Agoda",
    roomName: "Deluxe King Room",
    priceInr: "7500",
    deepLinkUrl: "https://www.agoda.com",
  });

  const [selectedHotelId, setSelectedHotelId] = useState<string>(
    initialHotels[0]?.id ?? ""
  );
  const [priceEdits, setPriceEdits] = useState<Record<string, string>>({});
  const [newPrice, setNewPrice] = useState({
    partnerName: "Agoda",
    roomName: "Deluxe Room",
    priceInr: "8500",
    taxesIncluded: false,
    freeCancellation: true,
    breakfastIncluded: true,
    deepLinkUrl: "https://www.agoda.com",
  });
  const [busyDealId, setBusyDealId] = useState<string | null>(null);

  // Guides & Settings state
  const [guides, setGuides] = useState<GuideDTO[]>(initialGuides);
  const [showGuideForm, setShowGuideForm] = useState(false);
  const [editingGuideId, setEditingGuideId] = useState<string | null>(null);
  const [savingGuide, setSavingGuide] = useState(false);
  const [guideForm, setGuideForm] = useState({
    title: "",
    city: "Jaipur",
    country: "India",
    category: "Weekend Escape",
    readTimeMinutes: 6,
    coverImage: "/images/hotel-jaipur.jpg",
    excerpt: "",
    contentMarkdown: "",
    published: true,
  });

  const [settings, setSettings] = useState<SiteSettingsMap>(initialSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  function notify(type: "ok" | "err", text: string) {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((cur) => (cur?.text === text ? null : cur));
    }, 3500);
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function refreshHotels() {
    const res = await fetch("/api/admin/deals");
    const data = (await res.json()) as { ok?: boolean; hotels?: HotelDTO[] };
    if (res.ok && data.ok && data.hotels) {
      setHotels(data.hotels);
    }
  }

  // Enquiry actions
  const filteredEnquiries = useMemo(
    () =>
      enquiries.filter((e) => {
        if (enqCat !== "ALL" && e.category !== enqCat) return false;
        if (enqStatus !== "ALL" && e.status !== enqStatus) return false;
        return true;
      }),
    [enquiries, enqCat, enqStatus]
  );

  async function saveEnquiry(id: string) {
    const draft = enqDrafts[id];
    if (!draft) return;
    setSavingEnqId(id);
    try {
      const res = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status: draft.status,
          adminNotes: draft.adminNotes,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        enquiry?: CharterEnquiryDTO;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.enquiry) {
        notify("err", data.error || "Failed to update enquiry.");
        return;
      }
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? data.enquiry! : e))
      );
      notify("ok", `Saved ${data.enquiry.referenceCode} (${data.enquiry.status}).`);
    } catch {
      notify("err", "Network error while saving enquiry.");
    } finally {
      setSavingEnqId(null);
    }
  }

  // Hotel & Partner Deal actions
  async function handleCreateHotel(e: React.FormEvent) {
    e.preventDefault();
    setCreatingHotel(true);
    try {
      const res = await fetch("/api/admin/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "hotel",
          name: newHotel.name,
          city: newHotel.city,
          stateOrRegion: newHotel.stateOrRegion,
          country: newHotel.country,
          starRating: Number(newHotel.starRating),
          guestRating: Number(newHotel.guestRating),
          propertyType: newHotel.propertyType,
          shortDescription: newHotel.shortDescription,
          description: newHotel.description,
          address: newHotel.address,
          amenities: newHotel.amenities
            .split(",")
            .map((a) => a.trim())
            .filter(Boolean),
          images: [newHotel.image.trim() || "/images/hotel-goa.jpg"],
          featured: newHotel.featured,
          initialPartner: {
            partnerName: newHotel.partnerName,
            roomName: newHotel.roomName,
            priceInr: Number(newHotel.priceInr),
            taxesIncluded: false,
            freeCancellation: true,
            breakfastIncluded: true,
            deepLinkUrl: newHotel.deepLinkUrl,
          },
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        hotel?: HotelDTO;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.hotel) {
        notify("err", data.error || "Could not create hotel. Check all fields.");
        return;
      }
      setHotels((prev) => [data.hotel!, ...prev]);
      setSelectedHotelId(data.hotel.id);
      setShowNewHotel(false);
      setNewHotel((prev) => ({
        ...prev,
        name: "",
        shortDescription: "",
        description: "",
        address: "",
      }));
      notify("ok", `Created hotel "${data.hotel.name}".`);
    } catch {
      notify("err", "Network error creating hotel.");
    } finally {
      setCreatingHotel(false);
    }
  }

  async function toggleHotelFeatured(hotel: HotelDTO) {
    setBusyDealId(hotel.id);
    try {
      const res = await fetch("/api/admin/deals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "hotel",
          id: hotel.id,
          featured: !hotel.featured,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; hotel?: HotelDTO };
      if (res.ok && data.ok && data.hotel) {
        setHotels((prev) =>
          prev.map((h) => (h.id === hotel.id ? data.hotel! : h))
        );
        notify(
          "ok",
          `${hotel.name} ${data.hotel.featured ? "marked featured" : "unfeatured"}.`
        );
      }
    } finally {
      setBusyDealId(null);
    }
  }

  async function deleteHotel(hotel: HotelDTO) {
    if (!window.confirm(`Delete "${hotel.name}" and all its partner prices?`)) {
      return;
    }
    setBusyDealId(hotel.id);
    try {
      const res = await fetch(
        `/api/admin/deals?kind=hotel&id=${encodeURIComponent(hotel.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        const next = hotels.filter((h) => h.id !== hotel.id);
        setHotels(next);
        if (selectedHotelId === hotel.id) {
          setSelectedHotelId(next[0]?.id ?? "");
        }
        notify("ok", `Deleted "${hotel.name}".`);
      } else {
        notify("err", "Failed to delete hotel.");
      }
    } finally {
      setBusyDealId(null);
    }
  }

  async function handleAddPartnerPrice(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedHotelId) return;
    setBusyDealId("new-price");
    try {
      const res = await fetch("/api/admin/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "price",
          hotelId: selectedHotelId,
          partnerName: newPrice.partnerName,
          roomName: newPrice.roomName,
          priceInr: Number(newPrice.priceInr),
          taxesIncluded: newPrice.taxesIncluded,
          freeCancellation: newPrice.freeCancellation,
          breakfastIncluded: newPrice.breakfastIncluded,
          deepLinkUrl: newPrice.deepLinkUrl,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify("err", data.error || "Failed to save partner price.");
        return;
      }
      await refreshHotels();
      notify("ok", `Saved ${newPrice.partnerName} rate.`);
    } finally {
      setBusyDealId(null);
    }
  }

  async function handleUpdatePrice(priceId: string, fallbackVal: number) {
    const raw = priceEdits[priceId];
    const nextPrice = raw !== undefined ? Number(raw) : fallbackVal;
    if (!Number.isFinite(nextPrice) || nextPrice < 500) {
      notify("err", "Enter a valid INR rate (min ₹500).");
      return;
    }
    setBusyDealId(priceId);
    try {
      const res = await fetch("/api/admin/deals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "price", id: priceId, priceInr: nextPrice }),
      });
      if (res.ok) {
        await refreshHotels();
        notify("ok", `Updated rate to ${formatInr(nextPrice)}.`);
      } else {
        notify("err", "Failed to update rate.");
      }
    } finally {
      setBusyDealId(null);
    }
  }

  async function handleDeletePrice(priceId: string) {
    setBusyDealId(priceId);
    try {
      const res = await fetch(
        `/api/admin/deals?kind=price&id=${encodeURIComponent(priceId)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        await refreshHotels();
        notify("ok", "Removed partner rate.");
      } else {
        notify("err", "Failed to remove partner rate.");
      }
    } finally {
      setBusyDealId(null);
    }
  }

  // Guide actions
  function startNewGuide() {
    setEditingGuideId(null);
    setGuideForm({
      title: "",
      city: "Jaipur",
      country: "India",
      category: "Weekend Escape",
      readTimeMinutes: 6,
      coverImage: "/images/hotel-jaipur.jpg",
      excerpt: "",
      contentMarkdown: "",
      published: true,
    });
    setShowGuideForm(true);
  }

  function startEditGuide(g: GuideDTO) {
    setEditingGuideId(g.id);
    setGuideForm({
      title: g.title,
      city: g.city,
      country: g.country,
      category: g.category,
      readTimeMinutes: g.readTimeMinutes,
      coverImage: g.coverImage,
      excerpt: g.excerpt,
      contentMarkdown: g.contentMarkdown,
      published: g.published,
    });
    setShowGuideForm(true);
  }

  async function handleSaveGuide(e: React.FormEvent) {
    e.preventDefault();
    setSavingGuide(true);
    try {
      const isEdit = Boolean(editingGuideId);
      const res = await fetch("/api/admin/guides", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEdit ? { id: editingGuideId, ...guideForm } : guideForm
        ),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        guide?: GuideDTO;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.guide) {
        notify("err", data.error || "Failed to save guide.");
        return;
      }
      setGuides((prev) =>
        isEdit
          ? prev.map((g) => (g.id === data.guide!.id ? data.guide! : g))
          : [data.guide!, ...prev]
      );
      setShowGuideForm(false);
      setEditingGuideId(null);
      notify("ok", isEdit ? "Guide updated." : "Guide published.");
    } finally {
      setSavingGuide(false);
    }
  }

  async function toggleGuidePublished(g: GuideDTO) {
    const res = await fetch("/api/admin/guides", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: g.id, published: !g.published }),
    });
    const data = (await res.json()) as { ok?: boolean; guide?: GuideDTO };
    if (res.ok && data.ok && data.guide) {
      setGuides((prev) =>
        prev.map((item) => (item.id === g.id ? data.guide! : item))
      );
      notify(
        "ok",
        `"${g.title.slice(0, 32)}…" ${data.guide.published ? "published" : "hidden"}.`
      );
    }
  }

  async function deleteGuide(g: GuideDTO) {
    if (!window.confirm(`Delete guide "${g.title}"?`)) return;
    const res = await fetch(
      `/api/admin/guides?id=${encodeURIComponent(g.id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setGuides((prev) => prev.filter((item) => item.id !== g.id));
      notify("ok", "Guide deleted.");
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        settings?: SiteSettingsMap;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.settings) {
        notify("err", data.error || "Failed to save settings.");
        return;
      }
      setSettings(data.settings);
      notify("ok", "Site & ad settings saved.");
      router.refresh();
    } finally {
      setSavingSettings(false);
    }
  }

  const selectedHotel = hotels.find((h) => h.id === selectedHotelId) ?? null;
  const maxPartnerClicks = Math.max(1, ...clicksByPartner.map((c) => c.count));
  const maxCityClicks = Math.max(1, ...clicksByCity.map((c) => c.count));
  const newEnquiryCount = enquiries.filter((e) => e.status === "NEW").length;
  const totalPartnerPrices = hotels.reduce(
    (sum, h) => sum + h.partnerPrices.length,
    0
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 border-b border-border-warm pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-gold uppercase">
            JetYatri Operations Console
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
            Admin Dashboard
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Signed in as <strong className="text-ink">{adminEmail}</strong> ·
            Travelpayouts API:{" "}
            <span
              className={
                travelpayoutsConfigured
                  ? "font-semibold text-forest"
                  : "font-semibold text-gold"
              }
            >
              {travelpayoutsConfigured
                ? "Live Keys Active"
                : "Fallback Tracking Mode"}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-strong bg-white px-4 py-2 text-xs font-semibold text-ink hover:border-terracotta hover:text-terracotta"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={clsx(
            "mt-4 flex items-center justify-between rounded-xl border px-4 py-2.5 text-sm font-medium",
            toast.type === "ok"
              ? "border-forest/30 bg-forest-soft text-forest-deep"
              : "border-terracotta/40 bg-terracotta-soft text-terracotta"
          )}
        >
          <span className="flex items-center gap-2">
            {toast.type === "ok" && <Check className="h-4 w-4" />}
            {toast.text}
          </span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="cursor-pointer p-0.5"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            { id: "overview", label: "Overview & Analytics", icon: BarChart3 },
            {
              id: "enquiries",
              label: `Charter Enquiries (${enquiries.length})`,
              icon: Plane,
            },
            {
              id: "deals",
              label: `Hotels & Partner Deals (${hotels.length})`,
              icon: BedDouble,
            },
            {
              id: "guides",
              label: `Guides & Ad Settings (${guides.length})`,
              icon: BookOpen,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={clsx(
                "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm",
                active
                  ? "border-forest bg-forest text-white"
                  : "border-border-warm bg-white text-ink-secondary hover:border-forest/40 hover:text-ink"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Overview & Analytics */}
      {tab === "overview" && (
        <div className="mt-7 space-y-7">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-border-warm bg-white p-5">
              <p className="text-xs font-semibold text-ink-muted uppercase">
                Affiliate Clicks
              </p>
              <p className="mt-2 font-serif text-3xl font-bold text-forest tabular-nums">
                {totalClicks.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Tracked via /api/track-click
              </p>
            </div>
            <div className="rounded-2xl border border-border-warm bg-white p-5">
              <p className="text-xs font-semibold text-ink-muted uppercase">
                Charter Enquiries
              </p>
              <p className="mt-2 font-serif text-3xl font-bold text-ink tabular-nums">
                {enquiries.length}
              </p>
              <p className="mt-1 text-xs font-semibold text-terracotta tabular-nums">
                {newEnquiryCount} awaiting quote (NEW)
              </p>
            </div>
            <div className="rounded-2xl border border-border-warm bg-white p-5">
              <p className="text-xs font-semibold text-ink-muted uppercase">
                Hotels &amp; OTA Rates
              </p>
              <p className="mt-2 font-serif text-3xl font-bold text-ink tabular-nums">
                {hotels.length}
              </p>
              <p className="mt-1 text-xs text-ink-muted tabular-nums">
                {totalPartnerPrices} active partner prices
              </p>
            </div>
            <div className="rounded-2xl border border-border-warm bg-white p-5">
              <p className="text-xs font-semibold text-ink-muted uppercase">
                Published Guides
              </p>
              <p className="mt-2 font-serif text-3xl font-bold text-ink tabular-nums">
                {guides.filter((g) => g.published).length}
              </p>
              <p className="mt-1 text-xs text-ink-muted tabular-nums">
                {recentContacts.length} contact messages
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <h2 className="font-serif text-lg font-semibold text-ink">
                Clicks by Booking Partner
              </h2>
              <div className="mt-4 space-y-3">
                {clicksByPartner.length > 0 ? (
                  clicksByPartner.map((row) => (
                    <div key={row.name}>
                      <div className="mb-1 flex justify-between text-xs font-semibold">
                        <span className="text-ink">{row.name}</span>
                        <span className="text-forest tabular-nums">
                          {row.count}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-canvas-muted">
                        <div
                          className="h-full rounded-full bg-forest"
                          style={{
                            width: `${Math.round((row.count / maxPartnerClicks) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-ink-muted">No clicks recorded yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <h2 className="font-serif text-lg font-semibold text-ink">
                Clicks by Destination City
              </h2>
              <div className="mt-4 space-y-3">
                {clicksByCity.length > 0 ? (
                  clicksByCity.map((row) => (
                    <div key={row.name}>
                      <div className="mb-1 flex justify-between text-xs font-semibold">
                        <span className="text-ink">{row.name}</span>
                        <span className="text-terracotta tabular-nums">
                          {row.count}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-canvas-muted">
                        <div
                          className="h-full rounded-full bg-terracotta"
                          style={{
                            width: `${Math.round((row.count / maxCityClicks) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-ink-muted">No city clicks yet.</p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border-warm bg-white p-6">
            <h2 className="font-serif text-lg font-semibold text-ink">
              Recent Affiliate Clicks
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead>
                  <tr className="border-b border-border-warm text-ink-muted uppercase">
                    <th className="pb-2.5 pr-3">Property</th>
                    <th className="pb-2.5 pr-3">City</th>
                    <th className="pb-2.5 pr-3">Partner</th>
                    <th className="pb-2.5 pr-3">Sub ID</th>
                    <th className="pb-2.5 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm">
                  {recentClicks.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2.5 pr-3 font-semibold text-ink">
                        {c.hotelName || c.hotelSlug || "Direct Deal"}
                      </td>
                      <td className="py-2.5 pr-3 text-ink-secondary">
                        {c.city || "—"}
                      </td>
                      <td className="py-2.5 pr-3 font-medium text-forest">
                        {c.partnerName}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-ink-muted">
                        {c.subId || "—"}
                      </td>
                      <td className="py-2.5 text-right text-ink-muted tabular-nums">
                        {formatDateTimeReadable(c.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {recentContacts.length > 0 && (
            <div className="rounded-2xl border border-border-warm bg-white p-6">
              <h2 className="font-serif text-lg font-semibold text-ink">
                Recent Contact Messages
              </h2>
              <div className="mt-4 divide-y divide-border-warm">
                {recentContacts.map((m) => (
                  <div key={m.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-ink">
                        {m.subject} —{" "}
                        <a
                          href={`mailto:${m.email}`}
                          className="font-medium text-forest underline"
                        >
                          {m.fullName} ({m.email})
                        </a>
                      </span>
                      <span className="text-ink-muted">
                        {formatDateTimeReadable(m.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      {m.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Charter Enquiries */}
      {tab === "enquiries" && (
        <div className="mt-7 space-y-5">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border-warm bg-white p-4">
            <select
              value={enqCat}
              onChange={(e) =>
                setEnqCat(e.target.value as "ALL" | CharterCategoryValue)
              }
              aria-label="Filter by charter category"
              className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs font-semibold text-ink"
            >
              <option value="ALL">All Categories</option>
              <option value="PRIVATE_JET">Private Jets</option>
              <option value="HELICOPTER">Helicopters</option>
              <option value="LUXURY_CAR">Luxury Cars</option>
            </select>
            <select
              value={enqStatus}
              onChange={(e) =>
                setEnqStatus(e.target.value as "ALL" | EnquiryStatusValue)
              }
              aria-label="Filter by status"
              className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs font-semibold text-ink"
            >
              <option value="ALL">All Statuses</option>
              <option value="NEW">NEW</option>
              <option value="QUOTED">QUOTED</option>
              <option value="BOOKED">BOOKED</option>
              <option value="CLOSED">CLOSED</option>
            </select>
            <span className="ml-auto text-xs text-ink-muted tabular-nums">
              Showing {filteredEnquiries.length} of {enquiries.length} enquiries
            </span>
          </div>

          <div className="space-y-4">
            {filteredEnquiries.map((enq) => {
              const draft = enqDrafts[enq.id] ?? {
                status: enq.status,
                adminNotes: enq.adminNotes ?? "",
              };
              return (
                <div
                  key={enq.id}
                  className="rounded-2xl border border-border-warm bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-warm pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-forest-deep">
                          {enq.referenceCode}
                        </span>
                        <span
                          className={clsx(
                            "rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase",
                            STATUS_STYLES[enq.status]
                          )}
                        >
                          {enq.status}
                        </span>
                        <span className="rounded-full bg-canvas-muted px-2.5 py-0.5 text-[11px] font-semibold text-ink-secondary">
                          {charterCategoryLabel(enq.category)}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-serif text-xl font-semibold text-ink">
                        {enq.originCity} → {enq.destinationCity}
                      </h3>
                      <p className="mt-0.5 text-xs text-ink-secondary">
                        {formatDateReadable(enq.travelDate)}
                        {enq.returnDate
                          ? ` to ${formatDateReadable(enq.returnDate)}`
                          : " (One-way)"}{" "}
                        · {enq.passengers} pax ·{" "}
                        {enq.vehicleOrAircraftPref || "Any suitable class"} ·{" "}
                        Budget:{" "}
                        <strong className="text-ink tabular-nums">
                          {enq.estimatedBudgetInr
                            ? formatInr(enq.estimatedBudgetInr)
                            : "Open"}
                        </strong>
                      </p>
                    </div>
                    <div className="text-left text-xs sm:text-right">
                      <p className="font-semibold text-ink">{enq.fullName}</p>
                      <a
                        href={`mailto:${enq.email}?subject=${encodeURIComponent(`JetYatri Privé Quote — ${enq.referenceCode}`)}`}
                        className="text-forest underline"
                      >
                        {enq.email}
                      </a>
                      <p className="text-ink-muted">{enq.phone}</p>
                    </div>
                  </div>

                  {enq.notes && (
                    <p className="mt-3 rounded-xl bg-canvas px-3.5 py-2.5 text-xs text-ink-secondary">
                      <strong className="text-ink">Client notes:</strong>{" "}
                      {enq.notes}
                    </p>
                  )}

                  <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        setEnqDrafts((prev) => ({
                          ...prev,
                          [enq.id]: {
                            ...draft,
                            status: e.target.value as EnquiryStatusValue,
                          },
                        }))
                      }
                      aria-label={`Status for ${enq.referenceCode}`}
                      className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs font-semibold text-ink md:col-span-3"
                    >
                      <option value="NEW">NEW</option>
                      <option value="QUOTED">QUOTED</option>
                      <option value="BOOKED">BOOKED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                    <input
                      type="text"
                      value={draft.adminNotes}
                      onChange={(e) =>
                        setEnqDrafts((prev) => ({
                          ...prev,
                          [enq.id]: { ...draft, adminNotes: e.target.value },
                        }))
                      }
                      placeholder="Internal operator quote notes, tail number, follow-up…"
                      className="rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-xs text-ink focus:border-forest focus:bg-white focus:outline-none md:col-span-7"
                    />
                    <button
                      type="button"
                      disabled={savingEnqId === enq.id}
                      onClick={() => saveEnquiry(enq.id)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-forest-hover disabled:opacity-60 md:col-span-2"
                    >
                      {savingEnqId === enq.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      Save
                    </button>
                  </div>
                </div>
              );
            })}
            {filteredEnquiries.length === 0 && (
              <div className="rounded-2xl border border-border-warm bg-white p-10 text-center text-sm text-ink-muted">
                No charter enquiries match the selected filters.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Hotels & Partner Deals */}
      {tab === "deals" && (
        <div className="mt-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Manage Properties &amp; Multi-OTA Rates
            </h2>
            <button
              type="button"
              onClick={() => setShowNewHotel((p) => !p)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-forest-hover"
            >
              {showNewHotel ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {showNewHotel ? "Cancel" : "Add New Hotel"}
            </button>
          </div>

          {showNewHotel && (
            <form
              onSubmit={handleCreateHotel}
              className="rounded-2xl border border-forest/30 bg-white p-6"
            >
              <h3 className="font-serif text-lg font-semibold text-ink">
                Create Hotel Listing
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  required
                  placeholder="Hotel name *"
                  value={newHotel.name}
                  onChange={(e) =>
                    setNewHotel({ ...newHotel, name: e.target.value })
                  }
                  className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="City *"
                  value={newHotel.city}
                  onChange={(e) =>
                    setNewHotel({ ...newHotel, city: e.target.value })
                  }
                  className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="State / Region *"
                  value={newHotel.stateOrRegion}
                  onChange={(e) =>
                    setNewHotel({ ...newHotel, stateOrRegion: e.target.value })
                  }
                  className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Country *"
                  value={newHotel.country}
                  onChange={(e) =>
                    setNewHotel({ ...newHotel, country: e.target.value })
                  }
                  className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm"
                />
                <select
                  value={newHotel.propertyType}
                  onChange={(e) =>
                    setNewHotel({
                      ...newHotel,
                      propertyType: e.target.value as PropertyTypeValue,
                    })
                  }
                  className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm"
                >
                  {(
                    [
                      "RESORT",
                      "BOUTIQUE_HOTEL",
                      "VILLA",
                      "HOMESTAY",
                      "HERITAGE",
                    ] as const
                  ).map((t) => (
                    <option key={t} value={t}>
                      {propertyTypeLabel(t)}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={newHotel.starRating}
                    onChange={(e) =>
                      setNewHotel({
                        ...newHotel,
                        starRating: Number(e.target.value),
                      })
                    }
                    placeholder="Stars"
                    className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    step="0.1"
                    min={1}
                    max={10}
                    value={newHotel.guestRating}
                    onChange={(e) =>
                      setNewHotel({
                        ...newHotel,
                        guestRating: Number(e.target.value),
                      })
                    }
                    placeholder="Rating"
                    className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm"
                  />
                </div>
                <input
                  required
                  placeholder="Full street address *"
                  value={newHotel.address}
                  onChange={(e) =>
                    setNewHotel({ ...newHotel, address: e.target.value })
                  }
                  className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm sm:col-span-2"
                />
                <input
                  required
                  placeholder="Cover image URL or /images/..."
                  value={newHotel.image}
                  onChange={(e) =>
                    setNewHotel({ ...newHotel, image: e.target.value })
                  }
                  className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Short description (min 10 chars) *"
                  value={newHotel.shortDescription}
                  onChange={(e) =>
                    setNewHotel({
                      ...newHotel,
                      shortDescription: e.target.value,
                    })
                  }
                  className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm sm:col-span-3"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Full description (min 20 chars) *"
                  value={newHotel.description}
                  onChange={(e) =>
                    setNewHotel({ ...newHotel, description: e.target.value })
                  }
                  className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm sm:col-span-3"
                />
                <input
                  required
                  placeholder="Amenities (comma-separated)"
                  value={newHotel.amenities}
                  onChange={(e) =>
                    setNewHotel({ ...newHotel, amenities: e.target.value })
                  }
                  className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm sm:col-span-3"
                />
                <input
                  required
                  placeholder="Initial Partner (e.g. Agoda)"
                  value={newHotel.partnerName}
                  onChange={(e) =>
                    setNewHotel({ ...newHotel, partnerName: e.target.value })
                  }
                  className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm"
                />
                <input
                  required
                  type="number"
                  min={500}
                  placeholder="Price INR"
                  value={newHotel.priceInr}
                  onChange={(e) =>
                    setNewHotel({ ...newHotel, priceInr: e.target.value })
                  }
                  className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm"
                />
                <input
                  required
                  type="url"
                  placeholder="Partner deep link URL"
                  value={newHotel.deepLinkUrl}
                  onChange={(e) =>
                    setNewHotel({ ...newHotel, deepLinkUrl: e.target.value })
                  }
                  className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm"
                />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-semibold text-ink">
                  <input
                    type="checkbox"
                    checked={newHotel.featured}
                    onChange={(e) =>
                      setNewHotel({ ...newHotel, featured: e.target.checked })
                    }
                    className="accent-forest"
                  />
                  Feature on Home page
                </label>
                <button
                  type="submit"
                  disabled={creatingHotel}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-forest px-5 py-2 text-xs font-semibold text-white hover:bg-forest-hover disabled:opacity-60"
                >
                  {creatingHotel && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Create Hotel
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Hotel List */}
            <div className="space-y-2 lg:col-span-5">
              {hotels.map((h) => (
                <div
                  key={h.id}
                  onClick={() => setSelectedHotelId(h.id)}
                  className={clsx(
                    "flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors",
                    selectedHotelId === h.id
                      ? "border-forest bg-forest-soft/60"
                      : "border-border-warm bg-white hover:border-border-strong"
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {h.name}
                    </p>
                    <p className="text-xs text-ink-muted tabular-nums">
                      {h.city} · {h.partnerPrices.length} rates · from{" "}
                      {h.lowestPriceInr > 0 ? formatInr(h.lowestPriceInr) : "—"}
                    </p>
                  </div>
                  <div
                    className="flex shrink-0 items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => toggleHotelFeatured(h)}
                      disabled={busyDealId === h.id}
                      title="Toggle featured"
                      aria-label={`Toggle featured for ${h.name}`}
                      className={clsx(
                        "cursor-pointer rounded-lg p-1.5",
                        h.featured
                          ? "bg-gold-soft text-gold"
                          : "text-ink-muted hover:bg-canvas-muted"
                      )}
                    >
                      <Star
                        className={clsx(
                          "h-4 w-4",
                          h.featured && "fill-current"
                        )}
                      />
                    </button>
                    <Link
                      href={`/hotel/${h.slug}`}
                      target="_blank"
                      aria-label={`View ${h.name}`}
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-canvas-muted hover:text-forest"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => deleteHotel(h)}
                      disabled={busyDealId === h.id}
                      aria-label={`Delete ${h.name}`}
                      className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-terracotta-soft hover:text-terracotta"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Partner Prices Editor */}
            <div className="lg:col-span-7">
              {selectedHotel ? (
                <div className="rounded-2xl border border-border-warm bg-white p-6">
                  <h3 className="font-serif text-xl font-semibold text-ink">
                    {selectedHotel.name} — Partner Prices
                  </h3>
                  <p className="text-xs text-ink-muted">
                    {selectedHotel.city}, {selectedHotel.country} ·{" "}
                    {propertyTypeLabel(selectedHotel.propertyType)}
                  </p>

                  <div className="mt-4 divide-y divide-border-warm">
                    {selectedHotel.partnerPrices.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink">
                            {p.partnerName}{" "}
                            {p.isLowest && (
                              <span className="ml-1 rounded-full bg-terracotta-soft px-2 py-0.5 text-[10px] font-bold text-terracotta uppercase">
                                Lowest
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-ink-muted">{p.roomName}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={500}
                            step={50}
                            value={priceEdits[p.id] ?? String(p.priceInr)}
                            onChange={(e) =>
                              setPriceEdits((prev) => ({
                                ...prev,
                                [p.id]: e.target.value,
                              }))
                            }
                            aria-label={`Price INR for ${p.partnerName}`}
                            className="w-28 rounded-lg border border-border-warm bg-canvas px-2.5 py-1.5 text-xs font-bold tabular-nums"
                          />
                          <button
                            type="button"
                            disabled={busyDealId === p.id}
                            onClick={() => handleUpdatePrice(p.id, p.priceInr)}
                            className="cursor-pointer rounded-lg bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-hover"
                          >
                            Update
                          </button>
                          <button
                            type="button"
                            disabled={busyDealId === p.id}
                            onClick={() => handleDeletePrice(p.id)}
                            aria-label={`Delete ${p.partnerName} rate`}
                            className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-terracotta-soft hover:text-terracotta"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={handleAddPartnerPrice}
                    className="mt-6 border-t border-border-warm pt-5"
                  >
                    <h4 className="text-xs font-semibold tracking-wide text-forest uppercase">
                      Add or Upsert Partner Price
                    </h4>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <input
                        required
                        value={newPrice.partnerName}
                        onChange={(e) =>
                          setNewPrice({
                            ...newPrice,
                            partnerName: e.target.value,
                          })
                        }
                        placeholder="Partner (Agoda, Booking.com…)"
                        className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs"
                      />
                      <input
                        required
                        value={newPrice.roomName}
                        onChange={(e) =>
                          setNewPrice({ ...newPrice, roomName: e.target.value })
                        }
                        placeholder="Room name"
                        className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs"
                      />
                      <input
                        required
                        type="number"
                        min={500}
                        value={newPrice.priceInr}
                        onChange={(e) =>
                          setNewPrice({ ...newPrice, priceInr: e.target.value })
                        }
                        placeholder="Price INR"
                        className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs tabular-nums"
                      />
                      <input
                        required
                        type="url"
                        value={newPrice.deepLinkUrl}
                        onChange={(e) =>
                          setNewPrice({
                            ...newPrice,
                            deepLinkUrl: e.target.value,
                          })
                        }
                        placeholder="https://..."
                        className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-3 text-xs text-ink-secondary">
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={newPrice.freeCancellation}
                            onChange={(e) =>
                              setNewPrice({
                                ...newPrice,
                                freeCancellation: e.target.checked,
                              })
                            }
                            className="accent-forest"
                          />
                          Free cancel
                        </label>
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={newPrice.breakfastIncluded}
                            onChange={(e) =>
                              setNewPrice({
                                ...newPrice,
                                breakfastIncluded: e.target.checked,
                              })
                            }
                            className="accent-forest"
                          />
                          Breakfast
                        </label>
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={newPrice.taxesIncluded}
                            onChange={(e) =>
                              setNewPrice({
                                ...newPrice,
                                taxesIncluded: e.target.checked,
                              })
                            }
                            className="accent-forest"
                          />
                          Taxes incl.
                        </label>
                      </div>
                      <button
                        type="submit"
                        disabled={busyDealId === "new-price"}
                        className="cursor-pointer rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-forest-hover"
                      >
                        Save Partner Rate
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="rounded-2xl border border-border-warm bg-white p-8 text-center text-sm text-ink-muted">
                  Select a hotel to manage its partner rates.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Guides & Ad Settings */}
      {tab === "guides" && (
        <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Destination Guides
              </h2>
              <button
                type="button"
                onClick={startNewGuide}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-forest-hover"
              >
                <Plus className="h-3.5 w-3.5" />
                New Guide
              </button>
            </div>

            {showGuideForm && (
              <form
                onSubmit={handleSaveGuide}
                className="space-y-3 rounded-2xl border border-forest/30 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-base font-semibold text-ink">
                    {editingGuideId ? "Edit Guide" : "Create Destination Guide"}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowGuideForm(false)}
                    className="cursor-pointer text-ink-muted hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <input
                  required
                  placeholder="Guide title *"
                  value={guideForm.title}
                  onChange={(e) =>
                    setGuideForm({ ...guideForm, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  <input
                    required
                    placeholder="City *"
                    value={guideForm.city}
                    onChange={(e) =>
                      setGuideForm({ ...guideForm, city: e.target.value })
                    }
                    className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs"
                  />
                  <select
                    value={guideForm.category}
                    onChange={(e) =>
                      setGuideForm({ ...guideForm, category: e.target.value })
                    }
                    className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs"
                  >
                    <option value="Weekend Escape">Weekend Escape</option>
                    <option value="Budget Guide">Budget Guide</option>
                    <option value="Honeymoon & Stays">Honeymoon &amp; Stays</option>
                    <option value="Adventure">Adventure</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={45}
                    value={guideForm.readTimeMinutes}
                    onChange={(e) =>
                      setGuideForm({
                        ...guideForm,
                        readTimeMinutes: Number(e.target.value),
                      })
                    }
                    placeholder="Read min"
                    className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs"
                  />
                </div>
                <input
                  required
                  placeholder="Cover image (/images/... or https://...)"
                  value={guideForm.coverImage}
                  onChange={(e) =>
                    setGuideForm({ ...guideForm, coverImage: e.target.value })
                  }
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Excerpt (min 15 chars) *"
                  value={guideForm.excerpt}
                  onChange={(e) =>
                    setGuideForm({ ...guideForm, excerpt: e.target.value })
                  }
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs"
                />
                <textarea
                  required
                  rows={4}
                  placeholder="Content / markdown paragraphs (min 30 chars) *"
                  value={guideForm.contentMarkdown}
                  onChange={(e) =>
                    setGuideForm({
                      ...guideForm,
                      contentMarkdown: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs"
                />
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={guideForm.published}
                      onChange={(e) =>
                        setGuideForm({
                          ...guideForm,
                          published: e.target.checked,
                        })
                      }
                      className="accent-forest"
                    />
                    Published
                  </label>
                  <button
                    type="submit"
                    disabled={savingGuide}
                    className="cursor-pointer rounded-full bg-forest px-5 py-2 text-xs font-semibold text-white hover:bg-forest-hover"
                  >
                    {savingGuide ? "Saving…" : "Save Guide"}
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2.5">
              {guides.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border-warm bg-white p-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span
                        className={clsx(
                          "rounded-full px-2 py-0.5 font-semibold",
                          g.published
                            ? "bg-forest-soft text-forest"
                            : "bg-canvas-muted text-ink-muted"
                        )}
                      >
                        {g.published ? "Published" : "Draft"}
                      </span>
                      <span className="text-ink-muted">
                        {g.city} · {g.category}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-ink">
                      {g.title}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleGuidePublished(g)}
                      aria-label={`Toggle publish for ${g.title}`}
                      className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-canvas-muted hover:text-forest"
                    >
                      {g.published ? (
                        <Eye className="h-4 w-4" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditGuide(g)}
                      aria-label={`Edit ${g.title}`}
                      className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-canvas-muted hover:text-forest"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteGuide(g)}
                      aria-label={`Delete ${g.title}`}
                      className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-terracotta-soft hover:text-terracotta"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Site & Ad Settings */}
          <form
            onSubmit={handleSaveSettings}
            className="h-fit space-y-4 rounded-2xl border border-border-warm bg-white p-6 lg:col-span-5"
          >
            <h2 className="font-serif text-xl font-semibold text-ink">
              Ad Slots &amp; Site Settings
            </h2>

            <div className="space-y-2.5 text-sm">
              {(
                [
                  ["ads_enabled", "Enable Ad Slots globally"],
                  ["ads_home_enabled", "Show Home page AdSlot"],
                  ["ads_guides_enabled", "Show Guides AdSlot"],
                  ["announcement_enabled", "Show top announcement bar"],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-xs font-semibold text-ink"
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={settings[key] === "true"}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        [key]: e.target.checked ? "true" : "false",
                      })
                    }
                    className="h-4 w-4 accent-forest"
                  />
                </label>
              ))}
            </div>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink-secondary">
                Google AdSense Publisher ID
              </span>
              <input
                type="text"
                value={settings.adsense_publisher_id}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    adsense_publisher_id: e.target.value,
                  })
                }
                placeholder="ca-pub-XXXXXXXXXXXXXXXX"
                className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs font-mono"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink-secondary">
                  Home Slot ID
                </span>
                <input
                  type="text"
                  value={settings.adsense_slot_home}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      adsense_slot_home: e.target.value,
                    })
                  }
                  placeholder="1234567890"
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs font-mono"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink-secondary">
                  Guide Slot ID
                </span>
                <input
                  type="text"
                  value={settings.adsense_slot_guide}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      adsense_slot_guide: e.target.value,
                    })
                  }
                  placeholder="0987654321"
                  className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs font-mono"
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink-secondary">
                Featured Announcement Text
              </span>
              <textarea
                rows={2}
                value={settings.featured_announcement}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    featured_announcement: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink-secondary">
                Charter Response SLA
              </span>
              <input
                type="text"
                value={settings.charter_response_sla}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    charter_response_sla: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs"
              />
            </label>

            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-forest py-2.5 text-xs font-semibold text-white hover:bg-forest-hover disabled:opacity-60"
            >
              {savingSettings ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Site Settings
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
