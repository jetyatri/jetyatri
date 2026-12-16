import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { invalidateHotelSearchCache, serializeHotel } from "@/lib/hotels";
import {
  adminCreateHotelSchema,
  adminCreatePriceSchema,
  adminPatchDealSchema,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const rows = await prisma.hotel.findMany({
      include: { partnerPrices: { orderBy: { priceInr: "asc" } } },
      orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
    });
    return NextResponse.json({
      ok: true,
      hotels: rows.map((r) => serializeHotel(r)),
    });
  } catch (err) {
    console.error("GET /api/admin/deals error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to fetch hotels and deals." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const kind =
    body && typeof body === "object" && "kind" in body
      ? (body as { kind?: unknown }).kind
      : "hotel";

  try {
    if (kind === "price") {
      const parsed = adminCreatePriceSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          {
            ok: false,
            error: "Invalid partner price fields.",
            issues: parsed.error.flatten().fieldErrors,
          },
          { status: 400 }
        );
      }
      const d = parsed.data;
      const hotel = await prisma.hotel.findUnique({ where: { id: d.hotelId } });
      if (!hotel) {
        return NextResponse.json(
          { ok: false, error: "Target hotel not found." },
          { status: 404 }
        );
      }

      const price = await prisma.partnerPrice.upsert({
        where: {
          hotelId_partnerName_roomName: {
            hotelId: d.hotelId,
            partnerName: d.partnerName,
            roomName: d.roomName,
          },
        },
        create: {
          hotelId: d.hotelId,
          partnerName: d.partnerName,
          roomName: d.roomName,
          priceInr: d.priceInr,
          taxesIncluded: d.taxesIncluded,
          freeCancellation: d.freeCancellation,
          breakfastIncluded: d.breakfastIncluded,
          deepLinkUrl: d.deepLinkUrl,
        },
        update: {
          priceInr: d.priceInr,
          taxesIncluded: d.taxesIncluded,
          freeCancellation: d.freeCancellation,
          breakfastIncluded: d.breakfastIncluded,
          deepLinkUrl: d.deepLinkUrl,
        },
      });

      await invalidateHotelSearchCache();
      return NextResponse.json(
        {
          ok: true,
          partnerPrice: { ...price, updatedAt: price.updatedAt.toISOString() },
        },
        { status: 201 }
      );
    }

    const parsed = adminCreateHotelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid hotel details.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const baseSlug = slugify(d.slug || `${d.name}-${d.city}`);
    if (!baseSlug) {
      return NextResponse.json(
        { ok: false, error: "Could not derive a valid hotel slug." },
        { status: 400 }
      );
    }

    const existing = await prisma.hotel.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created = await prisma.hotel.create({
      data: {
        slug: finalSlug,
        name: d.name,
        city: d.city,
        stateOrRegion: d.stateOrRegion,
        country: d.country,
        starRating: d.starRating,
        guestRating: d.guestRating,
        reviewCount: d.reviewCount,
        propertyType: d.propertyType,
        shortDescription: d.shortDescription,
        description: d.description,
        address: d.address,
        latitude: d.latitude,
        longitude: d.longitude,
        amenities: d.amenities,
        highlights:
          d.highlights.length > 0
            ? d.highlights
            : [
                `Curated ${d.city} stay verified by JetYatri`,
                "Multi-OTA INR price comparison available",
              ],
        roomOptions: [
          {
            name: d.initialPartner?.roomName || "Deluxe Signature Room",
            occupancy: "2 Adults",
            bedInfo: "1 King Bed",
            mealPlan: d.initialPartner?.breakfastIncluded
              ? "Breakfast Included"
              : "Room Only",
            sizeSqFt: 420,
            basePriceInr: d.initialPartner?.priceInr || 6500,
            perks: ["Complimentary Wi-Fi", "Welcome refreshment"],
          },
        ],
        images: d.images,
        featured: d.featured,
        ...(d.initialPartner
          ? {
              partnerPrices: {
                create: {
                  partnerName: d.initialPartner.partnerName,
                  roomName: d.initialPartner.roomName,
                  priceInr: d.initialPartner.priceInr,
                  taxesIncluded: d.initialPartner.taxesIncluded,
                  freeCancellation: d.initialPartner.freeCancellation,
                  breakfastIncluded: d.initialPartner.breakfastIncluded,
                  deepLinkUrl: d.initialPartner.deepLinkUrl,
                },
              },
            }
          : {}),
      },
      include: { partnerPrices: { orderBy: { priceInr: "asc" } } },
    });

    await invalidateHotelSearchCache();
    return NextResponse.json(
      { ok: true, hotel: serializeHotel(created) },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json(
        { ok: false, error: "A record with this unique identifier already exists." },
        { status: 400 }
      );
    }
    console.error("POST /api/admin/deals error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to create deal record." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = adminPatchDealSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Invalid update payload.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const d = parsed.data;

  try {
    if (d.kind === "hotel") {
      const existing = await prisma.hotel.findUnique({ where: { id: d.id } });
      if (!existing) {
        return NextResponse.json(
          { ok: false, error: "Hotel not found." },
          { status: 404 }
        );
      }
      const updated = await prisma.hotel.update({
        where: { id: d.id },
        data: {
          ...(d.name !== undefined ? { name: d.name } : {}),
          ...(d.featured !== undefined ? { featured: d.featured } : {}),
          ...(d.starRating !== undefined ? { starRating: d.starRating } : {}),
          ...(d.guestRating !== undefined ? { guestRating: d.guestRating } : {}),
          ...(d.shortDescription !== undefined
            ? { shortDescription: d.shortDescription }
            : {}),
        },
        include: { partnerPrices: { orderBy: { priceInr: "asc" } } },
      });
      await invalidateHotelSearchCache();
      return NextResponse.json({ ok: true, hotel: serializeHotel(updated) });
    }

    const existingPrice = await prisma.partnerPrice.findUnique({
      where: { id: d.id },
    });
    if (!existingPrice) {
      return NextResponse.json(
        { ok: false, error: "Partner price not found." },
        { status: 404 }
      );
    }

    const updatedPrice = await prisma.partnerPrice.update({
      where: { id: d.id },
      data: {
        ...(d.priceInr !== undefined ? { priceInr: d.priceInr } : {}),
        ...(d.roomName !== undefined ? { roomName: d.roomName } : {}),
        ...(d.taxesIncluded !== undefined
          ? { taxesIncluded: d.taxesIncluded }
          : {}),
        ...(d.freeCancellation !== undefined
          ? { freeCancellation: d.freeCancellation }
          : {}),
        ...(d.breakfastIncluded !== undefined
          ? { breakfastIncluded: d.breakfastIncluded }
          : {}),
        ...(d.deepLinkUrl !== undefined ? { deepLinkUrl: d.deepLinkUrl } : {}),
      },
    });
    await invalidateHotelSearchCache();
    return NextResponse.json({
      ok: true,
      partnerPrice: {
        ...updatedPrice,
        updatedAt: updatedPrice.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/deals error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to update record." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind");
  const id = searchParams.get("id")?.trim();

  if (!id || (kind !== "hotel" && kind !== "price")) {
    return NextResponse.json(
      { ok: false, error: "Query params `kind` (hotel|price) and `id` are required." },
      { status: 400 }
    );
  }

  try {
    if (kind === "hotel") {
      const existing = await prisma.hotel.findUnique({ where: { id } });
      if (!existing) {
        return NextResponse.json(
          { ok: false, error: "Hotel not found." },
          { status: 404 }
        );
      }
      await prisma.hotel.delete({ where: { id } });
    } else {
      const existing = await prisma.partnerPrice.findUnique({ where: { id } });
      if (!existing) {
        return NextResponse.json(
          { ok: false, error: "Partner price not found." },
          { status: 404 }
        );
      }
      await prisma.partnerPrice.delete({ where: { id } });
    }
    await invalidateHotelSearchCache();
    return NextResponse.json({ ok: true, deletedId: id });
  } catch (err) {
    console.error("DELETE /api/admin/deals error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to delete record." },
      { status: 500 }
    );
  }
}
