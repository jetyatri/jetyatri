import { NextResponse } from "next/server";
import { getHotelBySlug } from "@/lib/hotels";
import { compareVendorPrices } from "@/lib/providers/makcorps";
import { checkRateLimit, rateLimitExceededResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "compare", { limit: 5, windowMs: 60_000 });
  if (!rl.allowed) return rateLimitExceededResponse(rl);
  const slug = new URL(request.url).searchParams.get("slug") ?? "";
  const hotel = await getHotelBySlug(slug);
  if (!hotel) return NextResponse.json({ ok: false }, { status: 404 });
  return NextResponse.json({ ok: true, result: await compareVendorPrices(hotel.name, hotel.city) });
}
