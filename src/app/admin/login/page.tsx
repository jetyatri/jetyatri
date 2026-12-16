import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <div className="jy-shadow-soft rounded-3xl border border-border-warm bg-white p-7 sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest text-gold-light">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <p className="mt-4 text-xs font-semibold tracking-[0.16em] text-gold uppercase">
          JetYatri Operations
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-ink">
          Admin Sign In
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
          Protected with server-verified credentials and an HMAC-SHA256
          HTTP-only session cookie. Configure{" "}
          <code className="rounded bg-canvas-muted px-1 py-0.5 font-mono text-[11px]">
            ADMIN_EMAIL
          </code>{" "}
          and{" "}
          <code className="rounded bg-canvas-muted px-1 py-0.5 font-mono text-[11px]">
            ADMIN_PASSWORD
          </code>{" "}
          in your environment.
        </p>
        <LoginForm />
      </div>
    </div>
  );
}
