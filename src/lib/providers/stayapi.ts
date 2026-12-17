import { cachedCall, getJson, isoInDays } from "./cache";

// Add more MakeMyTrip city codes here once verified on makemytrip.com (see the city= value in a listing URL).
export const CITY_CODES: Record<string, string> = {
  bengaluru: "CTBLR", goa: "CTGOI", jaipur: "CTJAI", udaipur: "CTUDR", mumbai: "CTBOM",
};

export interface LiveStay {
  id: string;
  name: string;
  city: string;
  image: string | null;
  priceInr: number | null;
  taxes: unknown;
  coupon: unknown;
  checkIn: string;
  checkOut: string;
}

const toNumber = (v: any): number | null => {
  const n = Number(String(v?.amount ?? v?.value ?? v ?? "").replace(/[^0-9.]/g, ""));
  return n > 0 ? Math.round(n) : null;
};

export function parseStays(json: any, city: string, checkIn: string, checkOut: string): LiveStay[] {
  const list = [json?.data?.hotels, json?.data?.results, json?.data, json?.hotels, json?.results].find(Array.isArray) ?? [];
  return list.flatMap((h: any) => {
    const id = h?.hotel_id ?? h?.id;
    const name = h?.name ?? h?.hotel_name;
    if (!id || !name) return [];
    const photo = (h.photos ?? h.images)?.[0] ?? h.image ?? h.thumbnail;
    const image = typeof photo === "string" ? photo : photo?.url;
    return [{
      id: String(id), name: String(name), city, checkIn, checkOut,
      image: typeof image === "string" && image ? image.replace(/^\/\//, "https://") : null,
      priceInr: toNumber(h.listing_price ?? h.price ?? h.final_price ?? h.pricing?.price),
      taxes: h.taxes ?? h.tax ?? h.pricing?.taxes ?? null,
      coupon: h.coupon ?? h.coupon_code ?? h.pricing?.coupon ?? null,
    }];
  });
}

export async function getStays(city: string): Promise<LiveStay[]> {
  const key = process.env.STAYAPI_KEY;
  const code = CITY_CODES[city.trim().toLowerCase()];
  if (!key || !code) return [];
  const stays = await cachedCall("stayapi", code, Number(process.env.STAYAPI_MAX_CALLS) || 45, async () => {
    const checkIn = isoInDays(14);
    const checkOut = isoInDays(16);
    const json = await getJson(
      `https://api.stayapi.com/v1/makemytrip/search?city_code=${code}&check_in=${checkIn}&check_out=${checkOut}&adults=2&rooms=1&limit=10`,
      { "x-api-key": key },
    );
    const parsed = parseStays(json, city, checkIn, checkOut);
    if (!parsed.length) throw new Error(`no hotels parsed; response keys: ${Object.keys(json ?? {})}`);
    return parsed;
  });
  return stays ?? [];
}
