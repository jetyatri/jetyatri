import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SITE_CONFIG } from "@/lib/config";
import { charterCategoryLabel, formatInr } from "@/lib/format";
import { escapeHtml, sendOptionalEmail } from "@/lib/mailer";
import { checkRateLimit, rateLimitExceededResponse } from "@/lib/ratelimit";
import { charterEnquirySchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

async function generateUniqueReferenceCode(): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const num = crypto.randomInt(1000, 9999);
    const code = `JY-VIP-${num}`;
    const existing = await prisma.charterEnquiry.findUnique({
      where: { referenceCode: code },
      select: { id: true },
    });
    if (!existing) return code;
  }
  return `JY-VIP-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "charter_enquiry", {
    limit: 15,
    windowMs: 10 * 60_000,
  });
  if (!rl.allowed) {
    return rateLimitExceededResponse(rl);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = charterEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please check the highlighted enquiry fields.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const d = parsed.data;

  try {
    const referenceCode = await generateUniqueReferenceCode();
    const enquiry = await prisma.charterEnquiry.create({
      data: {
        referenceCode,
        category: d.category,
        originCity: d.originCity,
        destinationCity: d.destinationCity,
        travelDate: d.travelDate,
        returnDate: d.returnDate || null,
        passengers: d.passengers,
        vehicleOrAircraftPref: d.vehicleOrAircraftPref || null,
        estimatedBudgetInr: d.estimatedBudgetInr,
        fullName: d.fullName,
        email: d.email,
        phone: d.phone,
        notes: d.notes || null,
        status: "NEW",
      },
    });

    const categoryText = charterCategoryLabel(enquiry.category);
    const budgetText = enquiry.estimatedBudgetInr
      ? formatInr(enquiry.estimatedBudgetInr)
      : "Flexible / Not specified";

    const mailResult = await sendOptionalEmail({
      to: SITE_CONFIG.charterEmail,
      replyTo: enquiry.email,
      subject: `[${enquiry.referenceCode}] New ${categoryText} Enquiry: ${enquiry.originCity} → ${enquiry.destinationCity}`,
      text: [
        `Reference: ${enquiry.referenceCode}`,
        `Category: ${categoryText}`,
        `Route: ${enquiry.originCity} -> ${enquiry.destinationCity}`,
        `Travel Date: ${enquiry.travelDate}${enquiry.returnDate ? ` (Return: ${enquiry.returnDate})` : ""}`,
        `Passengers: ${enquiry.passengers}`,
        `Preference: ${enquiry.vehicleOrAircraftPref || "Open to recommendation"}`,
        `Estimated Budget: ${budgetText}`,
        `Client: ${enquiry.fullName} | ${enquiry.email} | ${enquiry.phone}`,
        `Notes: ${enquiry.notes || "None"}`,
      ].join("\n"),
      html: `
        <div style="font-family: sans-serif; color: #1C1917; max-width: 600px;">
          <h2 style="color: #1B4332;">New JetYatri Privé Enquiry — ${escapeHtml(enquiry.referenceCode)}</h2>
          <p><strong>Category:</strong> ${escapeHtml(categoryText)}</p>
          <p><strong>Route:</strong> ${escapeHtml(enquiry.originCity)} &rarr; ${escapeHtml(enquiry.destinationCity)}</p>
          <p><strong>Dates:</strong> ${escapeHtml(enquiry.travelDate)}${enquiry.returnDate ? ` to ${escapeHtml(enquiry.returnDate)}` : " (One-way)"}</p>
          <p><strong>Passengers:</strong> ${enquiry.passengers}</p>
          <p><strong>Preference:</strong> ${escapeHtml(enquiry.vehicleOrAircraftPref || "Open to recommendation")}</p>
          <p><strong>Estimated Budget:</strong> ${escapeHtml(budgetText)}</p>
          <hr style="border: none; border-top: 1px solid #E8E2D9;" />
          <p><strong>Client:</strong> ${escapeHtml(enquiry.fullName)}<br/>
          <strong>Email:</strong> ${escapeHtml(enquiry.email)}<br/>
          <strong>Phone:</strong> ${escapeHtml(enquiry.phone)}</p>
          ${enquiry.notes ? `<p><strong>Notes:</strong> ${escapeHtml(enquiry.notes)}</p>` : ""}
        </div>
      `,
    });

    return NextResponse.json(
      {
        ok: true,
        enquiry: {
          id: enquiry.id,
          referenceCode: enquiry.referenceCode,
          category: enquiry.category,
          originCity: enquiry.originCity,
          destinationCity: enquiry.destinationCity,
          travelDate: enquiry.travelDate,
          returnDate: enquiry.returnDate,
          passengers: enquiry.passengers,
          vehicleOrAircraftPref: enquiry.vehicleOrAircraftPref,
          estimatedBudgetInr: enquiry.estimatedBudgetInr,
          fullName: enquiry.fullName,
          email: enquiry.email,
          status: enquiry.status,
          createdAt: enquiry.createdAt.toISOString(),
        },
        emailNotification: mailResult.provider,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/charter-enquiry error:", err);
    return NextResponse.json(
      {
        ok: false,
        error: "Could not save your charter enquiry right now. Please email jetyatri@gmail.com directly.",
      },
      { status: 500 }
    );
  }
}
