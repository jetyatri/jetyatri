"use client";
import { useState } from "react";

export function CompareLivePrices({ slug }: { slug: string }) {
  const [state, setState] = useState<{ busy?: boolean; text?: string; data?: any }>({});
  async function load() {
    setState({ busy: true });
    try {
      const res = await fetch(`/api/hotels/compare?slug=${encodeURIComponent(slug)}`, { method: "POST" });
      const json = await res.json();
      setState(json.result ? { data: json.result } : { text: "Live prices are not available for this hotel right now." });
    } catch {
      setState({ text: "Could not load live prices. Please try again." });
    }
  }
  return (
    <div className="rounded-3xl border border-border-warm bg-white p-6">
      <button type="button" onClick={load} disabled={state.busy} className="font-semibold text-terracotta underline">
        {state.busy ? "Checking..." : "Compare Live OTA Prices"}
      </button>
      {state.text && <p className="mt-3 text-sm">{state.text}</p>}
      {state.data && (
        <ul className="mt-3 space-y-1 text-sm">
          <li>1 night, {state.data.checkIn}, 2 adults (cached up to 24 hours)</li>
          {state.data.vendors.map((v: any) => (
            <li key={v.vendor} className="flex justify-between"><span>{v.vendor}</span><span>{v.price}{v.tax ? ` + ${v.tax} tax` : ""}</span></li>
          ))}
        </ul>
      )}
    </div>
  );
}
