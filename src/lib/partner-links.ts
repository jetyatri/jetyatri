import { CITY_CODES } from "@/lib/providers/stayapi";
import { isoInDays } from "@/lib/providers/cache";

// Clean search URL for MakeMyTrip, Goibibo or Agoda. Returns null for other partners.
export function buildSearchUrl(partner: string, hotel: string, city: string, referer: string | null, hotelId?: string): string | null {
  const p = partner.toLowerCase();
  let stay = new URLSearchParams();
  try { stay = new URL(referer ?? "").searchParams; } catch {}
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  let checkIn = stay.get("checkIn") ?? "";
  let checkOut = stay.get("checkOut") ?? "";
  if (!iso.test(checkIn) || !iso.test(checkOut) || checkIn < isoInDays(0) || checkOut <= checkIn) {
    checkIn = isoInDays(14);
    checkOut = isoInDays(16);
  }
  const guests = String(Math.min(8, Math.max(1, Number(stay.get("guests")) || 2)));
  const q = `${hotel} ${city}`;
  const mdy = (d: string) => d.slice(5, 7) + d.slice(8) + d.slice(0, 4);
  const url = (base: string, params: Record<string, string>) => `${base}?${new URLSearchParams(params)}`;
  if (p.includes("makemytrip")) {
    const code = CITY_CODES[city.toLowerCase()];
    // Live listings carry the MakeMyTrip hotel id, so open that exact hotel.
    if (hotelId && /^\d+$/.test(hotelId) && code) {
      return url("https://www.makemytrip.com/hotels/hotel-details/", {
        hotelId, checkin: mdy(checkIn), checkout: mdy(checkOut), roomStayQualifier: `${guests}e0e`,
        city: code, locusId: code, locusType: "city", country: "IN",
      });
    }
    return url("https://www.makemytrip.com/hotels/hotel-listing/", {
      checkin: mdy(checkIn), checkout: mdy(checkOut), roomStayQualifier: `${guests}e0e`, searchText: q, country: "IN",
      ...(code ? { city: code, locusId: code, locusType: "city" } : {}),
    });
  }
  if (p.includes("goibibo")) return url("https://www.goibibo.com/hotels/hotel-listing/", { checkin: checkIn, checkout: checkOut, adults: guests, query: q });
  if (p.includes("agoda")) return url("https://www.agoda.com/search", { textToSearch: q, checkIn, checkOut, adults: guests, rooms: "1", currency: "INR" });
  return null;
}
