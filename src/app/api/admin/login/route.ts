import { NextResponse } from "next/server";
import {
  attachAdminSessionCookie,
  createAdminSessionToken,
  verifyAdminCredentials,
} from "@/lib/auth";
import { checkRateLimit, rateLimitExceededResponse } from "@/lib/ratelimit";
import { adminLoginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "admin_login", {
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
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Please provide a valid email and password." },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;
  const valid = verifyAdminCredentials(email, password);
  if (!valid) {
    return NextResponse.json(
      { ok: false, error: "Invalid admin email or password." },
      { status: 401 }
    );
  }

  const token = createAdminSessionToken(email);
  const response = NextResponse.json({
    ok: true,
    email: email.trim().toLowerCase(),
  });
  attachAdminSessionCookie(response, token, request);
  return response;
}
