import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { serializeGuide } from "@/lib/guides";
import { adminGuideCreateSchema, adminGuidePatchSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

function buildSectionsFromMarkdown(input: {
  contentMarkdown: string;
  bestTimeToVisit: string;
  idealDuration: string;
  dailyBudgetRange: string;
  gettingThere: string;
}) {
  const paragraphs = input.contentMarkdown
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const sections =
    paragraphs.length > 0
      ? paragraphs.map((para, idx) => {
          const lines = para.split("\n");
          const first = lines[0]?.trim() ?? "";
          if (first.startsWith("## ") || first.startsWith("# ")) {
            return {
              heading: first.replace(/^#+\s*/, ""),
              body: lines.slice(1).join("\n").trim() || first.replace(/^#+\s*/, ""),
            };
          }
          return {
            heading: idx === 0 ? "Overview & Highlights" : `Planning Note ${idx + 1}`,
            body: para,
          };
        })
      : [{ heading: "Overview", body: input.contentMarkdown }];

  return {
    bestTimeToVisit: input.bestTimeToVisit,
    idealDuration: input.idealDuration,
    dailyBudgetRange: input.dailyBudgetRange,
    gettingThere: input.gettingThere,
    sections,
    sampleItinerary: [],
    budgetTips: [
      "Compare partner hotel prices in INR on JetYatri before booking.",
      "Keep an 8–10% buffer for local taxes, transfers, and spontaneous meals.",
    ],
  };
}

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const rows = await prisma.destinationGuide.findMany({
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({
      ok: true,
      guides: rows.map(serializeGuide),
    });
  } catch (err) {
    console.error("GET /api/admin/guides error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to load guides." },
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

  const parsed = adminGuideCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Invalid guide details.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const baseSlug = slugify(d.slug || d.title);
  if (!baseSlug) {
    return NextResponse.json(
      { ok: false, error: "Could not derive a valid guide slug." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.destinationGuide.findUnique({
      where: { slug: baseSlug },
    });
    const finalSlug = existing
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const created = await prisma.destinationGuide.create({
      data: {
        slug: finalSlug,
        title: d.title,
        city: d.city,
        country: d.country,
        category: d.category,
        readTimeMinutes: d.readTimeMinutes,
        coverImage: d.coverImage,
        excerpt: d.excerpt,
        contentMarkdown: d.contentMarkdown,
        sections: buildSectionsFromMarkdown(d),
        metaTitle: d.metaTitle?.trim() || `${d.title} | JetYatri`,
        metaDescription: d.metaDescription?.trim() || d.excerpt.slice(0, 160),
        published: d.published,
      },
    });

    return NextResponse.json(
      { ok: true, guide: serializeGuide(created) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/guides error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to create guide." },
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

  const parsed = adminGuidePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Invalid guide update.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { id, ...fields } = parsed.data;

  try {
    const existing = await prisma.destinationGuide.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Guide not found." },
        { status: 404 }
      );
    }

    const updated = await prisma.destinationGuide.update({
      where: { id },
      data: {
        ...(fields.title !== undefined ? { title: fields.title } : {}),
        ...(fields.city !== undefined ? { city: fields.city } : {}),
        ...(fields.country !== undefined ? { country: fields.country } : {}),
        ...(fields.category !== undefined ? { category: fields.category } : {}),
        ...(fields.readTimeMinutes !== undefined
          ? { readTimeMinutes: fields.readTimeMinutes }
          : {}),
        ...(fields.coverImage !== undefined
          ? { coverImage: fields.coverImage }
          : {}),
        ...(fields.excerpt !== undefined ? { excerpt: fields.excerpt } : {}),
        ...(fields.contentMarkdown !== undefined
          ? { contentMarkdown: fields.contentMarkdown }
          : {}),
        ...(fields.metaTitle !== undefined
          ? { metaTitle: fields.metaTitle }
          : {}),
        ...(fields.metaDescription !== undefined
          ? { metaDescription: fields.metaDescription }
          : {}),
        ...(fields.published !== undefined
          ? { published: fields.published }
          : {}),
      },
    });

    return NextResponse.json({ ok: true, guide: serializeGuide(updated) });
  } catch (err) {
    console.error("PATCH /api/admin/guides error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to update guide." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "Guide `id` is required." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.destinationGuide.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Guide not found." },
        { status: 404 }
      );
    }
    await prisma.destinationGuide.delete({ where: { id } });
    return NextResponse.json({ ok: true, deletedId: id });
  } catch (err) {
    console.error("DELETE /api/admin/guides error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to delete guide." },
      { status: 500 }
    );
  }
}
