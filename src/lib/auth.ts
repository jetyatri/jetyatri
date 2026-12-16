import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const ADMIN_COOKIE_NAME = "jy_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours
const SCRYPT_SALT = "jetyatri-admin-scrypt-v1";

function getSessionSecret(): Buffer {
  const configured = process.env.SESSION_SECRET?.trim();
  const raw =
    configured && configured.length >= 16
      ? configured
      : `jetyatri-local-dev-secret:${process.env.DATABASE_URL || "fallback-key"}`;
  return crypto.createHash("sha256").update(raw).digest();
}

function getConfiguredAdminEmail(): string {
  return (process.env.ADMIN_EMAIL?.trim() || "admin@jetyatri.com").toLowerCase();
}

function getConfiguredAdminPassword(): string {
  const configured = process.env.ADMIN_PASSWORD;
  if (configured && configured.length > 0) {
    return configured;
  }
  // Safe non-empty fallback for local evaluation; override ADMIN_PASSWORD in production.
  return "JetYatriAdmin#2026";
}

function deriveKey(value: string): Buffer {
  return crypto.scryptSync(value, SCRYPT_SALT, 64);
}

export function verifyAdminCredentials(
  email: string,
  password: string
): boolean {
  const expectedEmail = getConfiguredAdminEmail();
  const expectedPassword = getConfiguredAdminPassword();

  const normalizedEmail = email.trim().toLowerCase();
  const emailMatch = crypto.timingSafeEqual(
    deriveKey(normalizedEmail),
    deriveKey(expectedEmail)
  );
  const passwordMatch = crypto.timingSafeEqual(
    deriveKey(password),
    deriveKey(expectedPassword)
  );

  return emailMatch && passwordMatch;
}

export interface AdminSessionPayload {
  email: string;
  role: "admin";
  iat: number;
  exp: number;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64").toString("utf8");
}

function signPayload(encodedPayload: string): string {
  const hmac = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest();
  return base64UrlEncode(hmac);
}

export function createAdminSessionToken(email: string): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: AdminSessionPayload = {
    email: email.trim().toLowerCase(),
    role: "admin",
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifyAdminSessionToken(
  token: string | undefined | null
): AdminSessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expectedSig = signPayload(encoded);
  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(base64UrlDecode(encoded)) as AdminSessionPayload;
    const nowSec = Math.floor(Date.now() / 1000);
    if (
      parsed.role !== "admin" ||
      typeof parsed.email !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= nowSec
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export async function requireAdmin(): Promise<
  | { session: AdminSessionPayload; errorResponse: null }
  | { session: null; errorResponse: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { ok: false, error: "Authentication required." },
        { status: 401 }
      ),
    };
  }
  return { session, errorResponse: null };
}

export function attachAdminSessionCookie(
  response: NextResponse,
  token: string,
  request?: Request
) {
  const proto = request?.headers.get("x-forwarded-proto");
  const isHttps =
    proto === "https" ||
    (request?.url ? request.url.startsWith("https://") : false);

  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearAdminSessionCookie(response: NextResponse) {
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
