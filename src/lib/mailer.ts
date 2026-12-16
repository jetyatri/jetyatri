import nodemailer from "nodemailer";
import { SITE_CONFIG } from "@/lib/config";

export interface MailPayload {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}

export interface MailResult {
  sent: boolean;
  provider: "resend" | "smtp" | "skipped";
}

/**
 * Optionally dispatches transactional email via Resend or SMTP (Nodemailer).
 * Safely skips without throwing when mail environment variables are absent.
 */
export async function sendOptionalEmail(
  payload: MailPayload
): Promise<MailResult> {
  const fromAddress =
    process.env.MAIL_FROM?.trim() ||
    `${SITE_CONFIG.name} Concierge <${SITE_CONFIG.charterEmail}>`;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [payload.to],
          reply_to: payload.replyTo,
          subject: payload.subject,
          text: payload.text,
          html: payload.html,
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (res.ok) {
        return { sent: true, provider: "resend" };
      }
      console.warn(`Resend email skipped after HTTP ${res.status}`);
    } catch (err) {
      console.warn("Resend email dispatch failed (non-fatal):", err);
    }
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpPort = Number.parseInt(process.env.SMTP_PORT?.trim() || "587", 10);

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: Number.isFinite(smtpPort) ? smtpPort : 587,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        connectionTimeout: 6000,
      });

      await transporter.sendMail({
        from: fromAddress,
        to: payload.to,
        replyTo: payload.replyTo,
        subject: payload.subject,
        text: payload.text,
        html: payload.html,
      });
      return { sent: true, provider: "smtp" };
    } catch (err) {
      console.warn("SMTP email dispatch failed (non-fatal):", err);
    }
  }

  return { sent: false, provider: "skipped" };
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
