import { cachedCall, getJson, isoInDays } from "./cache";

export interface VendorPrice { vendor: string; price: string; tax: string | null }

const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !["hotel", "the", "resort"].includes(w));

// Refuse a match unless most of the hotel's name is present, so another hotel's prices are never shown.
export function sameHotel(wanted: string, found: string) {
  const a = words(wanted);
  const b = new Set(words(found));
  return a.length > 0 && a.filter((w) => b.has(w)).length / a.length >= 0.6;
}

export function parseVendors(json: any): VendorPrice[] {
  const rows = json?.comparison?.[0];
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((row: any) => {
    const pick = (prefix: string) => Object.entries(row ?? {}).find(([k]) => new RegExp(`^${prefix}\\d*$`, "i").test(k))?.[1];
    const vendor = pick("vendor");
    const price = pick("price");
    const tax = pick("tax");
    return vendor && price ? [{ vendor: String(vendor), price: String(price), tax: tax ? String(tax) : null }] : [];
  });
}

export async function compareVendorPrices(name: string, city: string) {
  const key = process.env.MAKCORPS_API_KEY;
  if (!key) return null;
  const max = Number(process.env.MAKCORPS_MAX_CALLS) || 28;
  const base = "https://api.makcorps.com";
  const id = await cachedCall("makcorps", `map:${name}:${city}`, max, async () => {
    const list = await getJson(`${base}/mapping?api_key=${key}&name=${encodeURIComponent(`${name} ${city}`)}`);
    const match = (Array.isArray(list) ? list : []).find((h: any) => h?.document_id && sameHotel(name, String(h.name ?? "")));
    return String(match?.document_id ?? "none");
  });
  if (!id || id === "none") return null;
  const checkIn = isoInDays(14);
  const checkOut = isoInDays(15);
  return cachedCall("makcorps", `price:${id}`, max, async () => {
    const json = await getJson(`${base}/hotel?hotelid=${id}&rooms=1&adults=2&checkin=${checkIn}&checkout=${checkOut}&cur=INR&api_key=${key}`);
    const vendors = parseVendors(json);
    if (!vendors.length) throw new Error("no vendor prices");
    return { vendors, checkIn, checkOut };
  });
}
