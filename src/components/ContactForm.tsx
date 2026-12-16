"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export function ContactForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone: phone || null,
          subject,
          message,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        id?: string;
        error?: string;
        issues?: Record<string, string[]>;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || "Please check the highlighted fields.");
        if (data.issues) setFieldErrors(data.issues);
        return;
      }

      setSubmittedId(data.id ?? "received");
      setFullName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch {
      setError("Could not send your message. Please try again shortly.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId) {
    return (
      <div className="rounded-3xl border border-forest/25 bg-white p-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-soft text-forest">
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <h2 className="mt-4 font-serif text-2xl font-semibold text-ink">
          Message received
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
          Thank you for writing to JetYatri. Our team has logged your note (ref{" "}
          <span className="font-mono text-xs font-semibold text-ink">
            {submittedId.slice(-8).toUpperCase()}
          </span>
          ) and will reply within one business day.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedId(null)}
          className="mt-6 cursor-pointer rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-white hover:bg-forest-hover"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="jy-shadow-soft rounded-3xl border border-border-warm bg-white p-6 sm:p-8"
    >
      <h2 className="font-serif text-2xl font-semibold text-ink">
        Send us a message
      </h2>
      <p className="mt-1 text-sm text-ink-secondary">
        Questions about a hotel comparison, partnership, press, or custom trip?
        We read every message.
      </p>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-terracotta/40 bg-terracotta-soft px-4 py-3 text-sm font-medium text-terracotta"
        >
          {error}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Full Name *
          </span>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Aarav Sharma"
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
          {fieldErrors.fullName && (
            <span className="mt-1 block text-xs text-terracotta">
              {fieldErrors.fullName[0]}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Email Address *
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="aarav@example.com"
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
          {fieldErrors.email && (
            <span className="mt-1 block text-xs text-terracotta">
              {fieldErrors.email[0]}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Phone (optional)
          </span>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98000 00000"
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Subject *
          </span>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Hotel listing, partnership, or trip query"
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
          {fieldErrors.subject && (
            <span className="mt-1 block text-xs text-terracotta">
              {fieldErrors.subject[0]}
            </span>
          )}
        </label>

        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold text-ink-secondary">
            Message *
          </span>
          <textarea
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us how we can help…"
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-white focus:outline-none"
          />
          {fieldErrors.message && (
            <span className="mt-1 block text-xs text-terracotta">
              {fieldErrors.message[0]}
            </span>
          )}
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-hover disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending…
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Send Message
          </>
        )}
      </button>
    </form>
  );
}
