import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SITE_CONFIG } from "@/lib/config";
import { escapeHtml, sendOptionalEmail } from "@/lib/mailer";
import { checkRateLimit, rateLimitExceededResponse } from "@/lib/ratelimit";
import { contactMessageSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "contact_message", {
    limit: 12,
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

  const parsed = contactMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please review the highlighted fields.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const d = parsed.data;

  try {
    const saved = await prisma.contactMessage.create({
      data: {
        fullName: d.fullName,
        email: d.email,
        phone: d.phone || null,
        subject: d.subject,
        message: d.message,
      },
    });

    await sendOptionalEmail({
      to: SITE_CONFIG.supportEmail,
      replyTo: saved.email,
      subject: `[JetYatri Contact] ${saved.subject}`,
      text: `From: ${saved.fullName} <${saved.email}> (${saved.phone || "No phone"})\n\n${saved.message}`,
      html: `<p><strong>From:</strong> ${escapeHtml(saved.fullName)} (${escapeHtml(saved.email)}${saved.phone ? `, ${escapeHtml(saved.phone)}` : ""})</p><p><strong>Subject:</strong> ${escapeHtml(saved.subject)}</p><p>${escapeHtml(saved.message).replace(/\n/g, "<br/>")}</p>`,
    });

    return NextResponse.json(
      {
        ok: true,
        id: saved.id,
        createdAt: saved.createdAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/contact error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to send your message right now." },
      { status: 500 }
    );
  }
}
