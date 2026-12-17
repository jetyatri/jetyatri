import { DealButton } from "@/components/DealButton";
import type { LiveStay } from "@/lib/providers/stayapi";

export function LiveStays({ stays }: { stays: LiveStay[] }) {
  if (!stays.length) return null;
  return (
    <section className="mb-10">
      <h2 className="text-xl font-semibold">MakeMyTrip listings in {stays[0].city}</h2>
      <p className="mb-4 text-sm">Prices for {stays[0].checkIn} to {stays[0].checkOut}, 2 adults. Cached up to 24 hours; confirm on MakeMyTrip.</p>
      <nav className="mb-4 flex flex-wrap gap-2 text-sm">
        {["Goa", "Jaipur", "Udaipur", "Mumbai", "Bengaluru"].map((c) => (
          <a key={c} href={`/hotels?city=${c}`} className="rounded-full border border-border-warm bg-white px-4 py-1">{c}</a>
        ))}
      </nav>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stays.map((s) => (
          <article key={s.id} className="overflow-hidden rounded-2xl border border-border-warm bg-white">
            {s.image && <img src={s.image} alt={s.name} loading="lazy" className="h-40 w-full object-cover" />}
            <div className="space-y-2 p-4">
              <h3 className="font-semibold">{s.name}</h3>
              {s.priceInr && <p>₹{s.priceInr.toLocaleString("en-IN")} listed price</p>}
              <DealButton hotelSlug={`stay-${s.id}`} hotelName={s.name} city={s.city} partnerName="MakeMyTrip" targetUrl="https://www.makemytrip.com/hotels/" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
