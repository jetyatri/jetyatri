import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isSafeHttpUrl } from "@/lib/format";

const LINKS_API_URL = "https://api.travelpayouts.com/links/v1/create";
const HOTELLOOK_CACHE_URL = "https://engine.hotellook.com/api/v2/cache.json";
const DEFAULT_CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes
const LINK_CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

export interface TravelpayoutsConfig {
  token: string;
  marker: string;
  trs: number;
  configured: boolean;
}

export function getTravelpayoutsConfig(): TravelpayoutsConfig {
  const token = process.env.TRAVELPAYOUTS_TOKEN?.trim() || "";
  const marker = process.env.TRAVELPAYOUTS_MARKER?.trim() || "";
  const rawTrs = Number.parseInt(process.env.TRAVELPAYOUTS_TRS?.trim() || "0", 10);
  const trs = Number.isFinite(rawTrs) && rawTrs > 0 ? rawTrs : 0;

  return {
    token,
    marker,
    trs,
    configured: Boolean(token && marker),
  };
}

export async function readApiCache<T>(cacheKey: string): Promise<T | null> {
  try {
    const entry = await prisma.apiCache.findUnique({
      where: { cacheKey },
    });
    if (!entry) return null;
    if (entry.expiresAt.getTime() <= Date.now()) {
      await prisma.apiCache.delete({ where: { cacheKey } }).catch((err) => {
        console.warn("ApiCache expired cleanup skipped:", err);
      });
      return null;
    }
    return entry.payload as T;
  } catch (err) {
    console.warn("ApiCache read failed:", err);
    return null;
  }
}

export async function writeApiCache(
  cacheKey: string,
  provider: string,
  payload: unknown,
  ttlMs = DEFAULT_CACHE_TTL_MS
): Promise<void> {
  try {
    const expiresAt = new Date(Date.now() + ttlMs);
    const jsonPayload = payload as Prisma.InputJsonValue;
    await prisma.apiCache.upsert({
      where: { cacheKey },
      create: {
        cacheKey,
        provider,
        payload: jsonPayload,
        expiresAt,
      },
      update: {
        provider,
        payload: jsonPayload,
        expiresAt,
      },
    });
  } catch (err) {
    console.warn("ApiCache write failed:", err);
  }
}

export function buildDeterministicFallbackUrl(
  targetUrl: string,
  subId: string,
  partnerName: string,
  marker?: string
): string {
  if (!isSafeHttpUrl(targetUrl)) {
    return "https://www.booking.com";
  }
  const url = new URL(targetUrl);
  url.searchParams.set("utm_source", "jetyatri");
  url.searchParams.set("utm_medium", "metasearch");
  url.searchParams.set(
    "utm_campaign",
    partnerName.toLowerCase().replace(/[^a-z0-9]+/g, "_")
  );
  url.searchParams.set("sub_id", subId);
  if (marker) {
    url.searchParams.set("marker", marker);
  }
  return url.toString();
}

export interface ResolvedAffiliateLink {
  redirectUrl: string;
  source: "travelpayouts_api" | "cache" | "fallback";
}

/**
 * Resolves a partner URL through the Travelpayouts Links API when
 * TRAVELPAYOUTS_TOKEN and TRAVELPAYOUTS_MARKER are configured.
 * Falls back cleanly to a deterministic tracked URL otherwise.
 */
export async function resolveAffiliateLink(params: {
  targetUrl: string;
  subId: string;
  partnerName: string;
}): Promise<ResolvedAffiliateLink> {
  const { targetUrl, subId, partnerName } = params;
  const cfg = getTravelpayoutsConfig();
  const fallbackUrl = buildDeterministicFallbackUrl(
    targetUrl,
    subId,
    partnerName,
    cfg.marker || undefined
  );

  if (!cfg.configured || !isSafeHttpUrl(targetUrl)) {
    return { redirectUrl: fallbackUrl, source: "fallback" };
  }

  const cacheKey = `tp:link:${targetUrl}:${subId}`;
  const cached = await readApiCache<{ partnerUrl: string }>(cacheKey);
  if (cached?.partnerUrl && isSafeHttpUrl(cached.partnerUrl)) {
    return { redirectUrl: cached.partnerUrl, source: "cache" };
  }

  try {
    const markerNum = Number.parseInt(cfg.marker, 10);
    const body = {
      trs: cfg.trs || 1,
      marker: Number.isFinite(markerNum) ? markerNum : cfg.marker,
      shorten: false,
      links: [{ url: targetUrl, sub_id: subId }],
    };

    const response = await fetch(LINKS_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Access-Token": cfg.token,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(4500),
      cache: "no-store",
    });

    if (!response.ok) {
      console.warn(
        `Travelpayouts Links API responded with HTTP ${response.status}; using tracked fallback.`
      );
      return { redirectUrl: fallbackUrl, source: "fallback" };
    }

    const data = (await response.json()) as {
      result?: {
        links?: Array<{
          url?: string;
          partner_url?: string;
          code?: string;
        }>;
      };
    };

    const partnerUrl = data?.result?.links?.[0]?.partner_url;
    if (partnerUrl && isSafeHttpUrl(partnerUrl)) {
      await writeApiCache(
        cacheKey,
        "travelpayouts_links",
        { partnerUrl },
        LINK_CACHE_TTL_MS
      );
      return { redirectUrl: partnerUrl, source: "travelpayouts_api" };
    }

    return { redirectUrl: fallbackUrl, source: "fallback" };
  } catch (err) {
    console.warn("Travelpayouts Links API request failed; using fallback:", err);
    return { redirectUrl: fallbackUrl, source: "fallback" };
  }
}

export interface TravelpayoutsCityRate {
  hotelName: string;
  priceAvgInr: number;
  stars: number;
  cachedAt: string;
}

/**
 * Fetches live cached hotel price signals from Travelpayouts Data API
 * (Hotellook cache endpoint) with PostgreSQL ApiCache TTL persistence.
 * Returns an empty array gracefully when keys are absent or upstream fails.
 */
export async function fetchTravelpayoutsCityRates(params: {
  city: string;
  checkIn?: string;
  checkOut?: string;
  limit?: number;
}): Promise<{
  rates: TravelpayoutsCityRate[];
  source: "travelpayouts_live" | "cache" | "database_only";
}> {
  const cfg = getTravelpayoutsConfig();
  const cityClean = params.city.trim();
  if (!cityClean) {
    return { rates: [], source: "database_only" };
  }

  const checkIn =
    params.checkIn ||
    new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
  const checkOut =
    params.checkOut ||
    new Date(Date.now() + 9 * 86_400_000).toISOString().slice(0, 10);
  const cacheKey = `tp:hotels:${cityClean.toLowerCase()}:${checkIn}:${checkOut}`;

  const cached = await readApiCache<{ rates: TravelpayoutsCityRate[] }>(cacheKey);
  if (cached && Array.isArray(cached.rates)) {
    return { rates: cached.rates, source: "cache" };
  }

  if (!cfg.token) {
    return { rates: [], source: "database_only" };
  }

  try {
    const url = new URL(HOTELLOOK_CACHE_URL);
    url.searchParams.set("location", cityClean);
    url.searchParams.set("currency", "inr");
    url.searchParams.set("checkIn", checkIn);
    url.searchParams.set("checkOut", checkOut);
    url.searchParams.set("limit", String(params.limit ?? 10));
    url.searchParams.set("token", cfg.token);

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
        "X-Access-Token": cfg.token,
      },
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });

    if (!response.ok) {
      await writeApiCache(
        cacheKey,
        "travelpayouts_data",
        { rates: [] },
        5 * 60_000
      );
      return { rates: [], source: "database_only" };
    }

    const raw = (await response.json()) as unknown;
    const nowIso = new Date().toISOString();
    const rates: TravelpayoutsCityRate[] = Array.isArray(raw)
      ? raw
          .filter(
            (item): item is Record<string, unknown> =>
              Boolean(item) && typeof item === "object"
          )
          .map((item) => ({
            hotelName: String(item.hotelName ?? "").trim(),
            priceAvgInr: Math.round(Number(item.priceAvg ?? item.priceFrom ?? 0)),
            stars: Number(item.stars ?? 0),
            cachedAt: nowIso,
          }))
          .filter((r) => r.hotelName.length > 0 && r.priceAvgInr > 0)
      : [];

    await writeApiCache(
      cacheKey,
      "travelpayouts_data",
      { rates },
      DEFAULT_CACHE_TTL_MS
    );

    return {
      rates,
      source: rates.length > 0 ? "travelpayouts_live" : "database_only",
    };
  } catch (err) {
    console.warn("Travelpayouts Data API unavailable; falling back to DB:", err);
    return { rates: [], source: "database_only" };
  }
}
