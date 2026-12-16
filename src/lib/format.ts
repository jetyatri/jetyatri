const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrNumberFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

/**
 * Formats an integer/number in Indian Rupees using Indian comma grouping
 * (e.g. 12450 -> "₹12,450", 125000 -> "₹1,25,000").
 */
export function formatInr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return inrFormatter.format(safe);
}

export function formatIndianNumber(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return inrNumberFormatter.format(safe);
}

export function formatInrCompact(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  if (safe >= 10_000_000) {
    return `₹${(safe / 10_000_000).toFixed(2).replace(/\.00$/, "")} Cr`;
  }
  if (safe >= 100_000) {
    return `₹${(safe / 100_000).toFixed(1).replace(/\.0$/, "")} L`;
  }
  if (safe >= 1_000) {
    return `₹${(safe / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return formatInr(safe);
}

export function formatDateReadable(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return String(isoOrDate);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateTimeReadable(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return String(isoOrDate);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function getFutureDateIso(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

export function getNightCount(checkIn?: string, checkOut?: string): number {
  if (!checkIn || !checkOut) return 1;
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const diff = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  return diff > 0 && diff <= 60 ? diff : 1;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function titleCase(value: string): string {
  return value
    .replace(/[-_]+/g, " ")
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function propertyTypeLabel(type: string): string {
  switch (type) {
    case "RESORT":
      return "Resort";
    case "BOUTIQUE_HOTEL":
      return "Boutique Hotel";
    case "VILLA":
      return "Private Villa";
    case "HOMESTAY":
      return "Homestay";
    case "HERITAGE":
      return "Heritage Stay";
    default:
      return titleCase(type);
  }
}

export function charterCategoryLabel(category: string): string {
  switch (category) {
    case "PRIVATE_JET":
      return "Private Jet";
    case "HELICOPTER":
      return "Helicopter";
    case "LUXURY_CAR":
      return "Luxury Car";
    default:
      return titleCase(category);
  }
}

export function ratingVerdict(rating: number): string {
  if (rating >= 9.3) return "Exceptional";
  if (rating >= 8.8) return "Superb";
  if (rating >= 8.3) return "Fabulous";
  if (rating >= 7.8) return "Very Good";
  return "Good";
}

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function safeImageSrc(
  raw: string | undefined | null,
  fallback = "/images/hero-udaipur.jpg"
): string {
  if (!raw || !raw.trim()) return fallback;
  const trimmed = raw.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  return isSafeHttpUrl(trimmed) ? trimmed : fallback;
}
