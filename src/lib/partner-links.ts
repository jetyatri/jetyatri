// Adds the visitor's dates and guests to plain OTA search links. Affiliate deep links are left alone.
export function withStayDetails(target: string, referer: string | null): string {
  try {
    const url = new URL(target);
    const stay = new URL(referer ?? "").searchParams;
    const checkIn = stay.get("checkIn");
    const checkOut = stay.get("checkOut");
    const iso = /^\d{4}-\d{2}-\d{2}$/;
    if (!checkIn || !checkOut || !iso.test(checkIn) || !iso.test(checkOut)) return target;
    const guests = String(Number(stay.get("guests")) || 2);
    const set = (values: Record<string, string>) =>
      Object.entries(values).forEach(([k, v]) => url.searchParams.set(k, v));
    const mdy = (d: string) => d.slice(5, 7) + d.slice(8) + d.slice(0, 4);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "agoda.com") set({ checkIn, checkOut, adults: guests });
    else if (host === "booking.com") set({ checkin: checkIn, checkout: checkOut, group_adults: guests });
    else if (host === "trip.com") set({ checkin: checkIn, checkout: checkOut, adult: guests });
    else if (host === "makemytrip.com") set({ checkin: mdy(checkIn), checkout: mdy(checkOut) });
    return url.toString();
  } catch {
    return target;
  }
}
