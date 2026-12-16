"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Unable to reach authentication server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-terracotta/40 bg-terracotta-soft px-3.5 py-2.5 text-xs font-semibold text-terracotta"
        >
          {error}
        </div>
      )}
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-ink-secondary">
          Admin Email
        </span>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@jetyatri.com"
          className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-ink-secondary">
          Password
        </span>
        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter admin password"
          className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
        />
      </label>
      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-forest py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-hover disabled:opacity-70"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Signing in…
          </>
        ) : (
          <>
            <Lock className="h-4 w-4 text-gold-light" />
            Sign in to Admin Console
          </>
        )}
      </button>
    </form>
  );
}
