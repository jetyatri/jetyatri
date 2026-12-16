import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  adminEnquiryPatchSchema,
  charterCategoryEnum,
  enquiryStatusEnum,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const categoryRaw = searchParams.get("category");
    const statusRaw = searchParams.get("status");

    const where: Prisma.CharterEnquiryWhereInput = {};
    if (categoryRaw && categoryRaw !== "ALL") {
      const c = charterCategoryEnum.safeParse(categoryRaw);
      if (c.success) where.category = c.data;
    }
    if (statusRaw && statusRaw !== "ALL") {
      const s = enquiryStatusEnum.safeParse(statusRaw);
      if (s.success) where.status = s.data;
    }

    const enquiries = await prisma.charterEnquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      ok: true,
      enquiries: enquiries.map((e) => ({
        ...e,
        createdAt: e.createdAt.toISOString(),
        updatedAt: e.updatedAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/enquiries error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to load enquiries." },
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

  const parsed = adminEnquiryPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Invalid enquiry update payload.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { id, status, adminNotes } = parsed.data;

  try {
    const existing = await prisma.charterEnquiry.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Charter enquiry not found." },
        { status: 404 }
      );
    }

    const updated = await prisma.charterEnquiry.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(adminNotes !== undefined ? { adminNotes: adminNotes || null } : {}),
      },
    });

    return NextResponse.json({
      ok: true,
      enquiry: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/enquiries error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to update enquiry." },
      { status: 500 }
    );
  }
}
