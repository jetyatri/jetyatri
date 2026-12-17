"use client";
import { useEffect, useRef } from "react";

export function LiveHotelWidget() {
  const src = process.env.NEXT_PUBLIC_TP_WIDGET_SRC?.trim();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current;
    if (!host || !src) return;
    host.replaceChildren();
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    host.appendChild(script);
    return () => host.replaceChildren();
  }, [src]);
  return src ? <div ref={ref} className="mb-8" /> : null;
}
