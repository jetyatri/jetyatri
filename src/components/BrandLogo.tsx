import clsx from "clsx";

export function BrandLogo({
  tone = "dark",
  showSub = false,
}: {
  tone?: "dark" | "light";
  showSub?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={clsx(
          "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
          tone === "light"
            ? "border-gold-light/40 bg-white/10 text-gold-light"
            : "border-forest/15 bg-forest text-gold-light"
        )}
      >
        <svg
          viewBox="0 0 28 28"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M4 17.5L23.5 6.5L17.5 22.5L13.2 15.8L4 17.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M13.2 15.8L23.5 6.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="8" cy="21.5" r="1.4" fill="currentColor" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={clsx(
            "font-serif text-[1.32rem] font-semibold tracking-tight",
            tone === "light" ? "text-white" : "text-forest-deep"
          )}
        >
          Jet<span className={tone === "light" ? "text-gold-light" : "text-gold"}>Yatri</span>
        </span>
        {showSub && (
          <span
            className={clsx(
              "mt-0.5 text-[10px] font-medium tracking-[0.16em] uppercase",
              tone === "light" ? "text-white/65" : "text-ink-muted"
            )}
          >
            Stays · Trips · Privé
          </span>
        )}
      </span>
    </span>
  );
}
