import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildSearchUrl } from "@/lib/partner-links";
import { convertWithCuelinks } from "@/lib/providers/cuelinks";
import { checkRateLimit, rateLimitExceededResponse } from "@/lib/ratelimit";
import { resolveAffiliateLink } from "@/lib/travelpayouts";
import { trackClickSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "track_click", {
    limit: 60,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return rateLimitExceededResponse(rl);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = trackClickSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Invalid click-tracking payload.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const generatedSubId =
    data.subId?.trim() ||
    `jy_${(data.hotelSlug || "deal").slice(0, 28)}_${crypto.randomBytes(3).toString("hex")}`;

  try {
    const cleanUrl = data.hotelName && data.city
      ? buildSearchUrl(data.partnerName, data.hotelName, data.city, request.headers.get("referer"), data.hotelSlug?.startsWith("stay-") ? data.hotelSlug.slice(5) : undefined)
      : null;
    const cuelink = cleanUrl ? await convertWithCuelinks(cleanUrl) : null;
    const resolved = cuelink ? { redirectUrl: cuelink, source: "cuelinks" as const } : await resolveAffiliateLink({
      targetUrl: cleanUrl ?? data.targetUrl,
      subId: generatedSubId,
      partnerName: data.partnerName,
    });

    const userAgent = request.headers.get("user-agent")?.slice(0, 500) ?? null;

    const click = await prisma.affiliateClick.create({
      data: {
        hotelSlug: data.hotelSlug || null,
        hotelName: data.hotelName || null,
        city: data.city || null,
        partnerName: data.partnerName,
        targetUrl: resolved.redirectUrl,
        subId: generatedSubId,
        userAgent,
      },
    });

    return NextResponse.json({
      ok: true,
      redirectUrl: resolved.redirectUrl,
      clickId: click.id,
      linkSource: resolved.source,
    });
  } catch (err) {
    console.error("POST /api/track-click error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to record partner click." },
      { status: 500 }
    );
  }
}
