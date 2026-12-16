"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import clsx from "clsx";
import { SITE_CONFIG } from "@/lib/config";

interface CopyEmailButtonProps {
  email?: string;
  variant?: "light" | "dark" | "gold";
  showMailto?: boolean;
  className?: string;
  label?: string;
}

export function CopyEmailButton({
  email = SITE_CONFIG.charterEmail,
  variant = "light",
  showMailto = true,
  className,
  label,
}: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = email;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  }

  const containerStyles = {
    light: "border-border-warm bg-white text-ink",
    dark: "border-white/20 bg-white/10 text-white backdrop-blur-sm",
    gold: "border-gold/40 bg-gold-soft text-ink",
  }[variant];

  const btnStyles = {
    light: "bg-canvas-muted text-forest hover:bg-forest hover:text-white",
    dark: "bg-gold-light/20 text-gold-light hover:bg-gold-light hover:text-forest-deep",
    gold: "bg-forest text-white hover:bg-forest-hover",
  }[variant];

  return (
    <div
      className={clsx(
        "inline-flex flex-wrap items-center gap-2 rounded-full border py-1.5 pl-3.5 pr-1.5 text-sm",
        containerStyles,
        className
      )}
    >
      <Mail
        className={clsx(
          "h-4 w-4 shrink-0",
          variant === "dark" ? "text-gold-light" : "text-gold"
        )}
      />
      {showMailto ? (
        <a
          href={`mailto:${email}`}
          className="font-medium underline-offset-4 hover:underline"
        >
          {label || email}
        </a>
      ) : (
        <span className="font-medium">{label || email}</span>
      )}
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy ${email} to clipboard`}
        className={clsx(
          "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors",
          btnStyles
        )}
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5" />
            Copied
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            Copy
          </>
        )}
      </button>
    </div>
  );
}
