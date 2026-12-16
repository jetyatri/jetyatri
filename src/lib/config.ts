function normalizeSiteUrl(raw?: string): string {
  const fallback = "https://jetyatri.vercel.app";
  if (!raw || !raw.trim()) return fallback;
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export const SITE_CONFIG = {
  name: "JetYatri",
  tagline: "Smart Stays, Tailored Trips & Private Charters",
  description:
    "Compare hotel prices across leading booking partners in INR, build transparent budget trip itineraries, and arrange bespoke private jets, helicopters, and chauffeur-driven luxury cars with JetYatri Privé.",
  siteUrl: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  supportEmail:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || "jetyatri@gmail.com",
  charterEmail:
    process.env.NEXT_PUBLIC_CHARTER_EMAIL?.trim() || "jetyatri@gmail.com",
  currency: "INR",
  locale: "en-IN",
  fallbackImage: "/images/hero-udaipur.jpg",
} as const;

export interface DestinationMeta {
  slug: string;
  city: string;
  stateOrRegion: string;
  country: string;
  tagline: string;
  bestTime: string;
  image: string;
  aliases: string[];
  popularAreas: string[];
  iataCode: string;
}

export const CURATED_DESTINATIONS: DestinationMeta[] = [
  {
    slug: "goa",
    city: "Goa",
    stateOrRegion: "Goa",
    country: "India",
    tagline: "Laterite villas, quiet coves & coastal dining",
    bestTime: "Nov – Feb",
    image: "/images/hotel-goa.jpg",
    aliases: ["goa", "north goa", "south goa", "assagao", "palolem", "panaji"],
    popularAreas: ["Assagao", "Anjuna", "Candolim", "Palolem", "Fontainhas"],
    iataCode: "GOX",
  },
  {
    slug: "udaipur",
    city: "Udaipur",
    stateOrRegion: "Rajasthan",
    country: "India",
    tagline: "Lakeside sandstone palaces & sunset courtyards",
    bestTime: "Oct – Mar",
    image: "/images/hero-udaipur.jpg",
    aliases: ["udaipur", "lake pichola", "mewar"],
    popularAreas: ["Lake Pichola", "Fateh Sagar", "Badi Lake", "Old City"],
    iataCode: "UDR",
  },
  {
    slug: "jaipur",
    city: "Jaipur",
    stateOrRegion: "Rajasthan",
    country: "India",
    tagline: "Restored pink-city havelis, craft & royal forts",
    bestTime: "Oct – Mar",
    image: "/images/hotel-jaipur.jpg",
    aliases: ["jaipur", "pink city", "amer"],
    popularAreas: ["Civil Lines", "Bani Park", "Amer Road", "C-Scheme"],
    iataCode: "JAI",
  },
  {
    slug: "manali",
    city: "Manali",
    stateOrRegion: "Himachal Pradesh",
    country: "India",
    tagline: "Cedar-wood chalets, deodar trails & alpine air",
    bestTime: "Mar – Jun & Oct – Jan",
    image: "/images/hotel-manali.jpg",
    aliases: ["manali", "old manali", "naggar", "kullu", "solang"],
    popularAreas: ["Old Manali", "Naggar", "Vashisht", "Solang Valley"],
    iataCode: "KUU",
  },
  {
    slug: "munnar",
    city: "Munnar",
    stateOrRegion: "Kerala",
    country: "India",
    tagline: "Misty tea-estate bungalows & cardamom hills",
    bestTime: "Sep – Mar",
    image: "/images/hotel-kerala.jpg",
    aliases: ["munnar", "kerala", "chithirapuram", "idukki"],
    popularAreas: ["Chithirapuram", "Pothamedu", "Devikulam", "Suryanelli"],
    iataCode: "COK",
  },
  {
    slug: "rishikesh",
    city: "Rishikesh",
    stateOrRegion: "Uttarakhand",
    country: "India",
    tagline: "Ganges-side sanctuaries, yoga & river rapids",
    bestTime: "Sep – Nov & Feb – May",
    image:
      "https://images.pexels.com/photos/38044214/pexels-photo-38044214.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    aliases: ["rishikesh", "tapovan", "shivpuri", "uttarakhand"],
    popularAreas: ["Tapovan", "Shivpuri", "Laxman Jhula", "Muni Ki Reti"],
    iataCode: "DED",
  },
  {
    slug: "mumbai",
    city: "Mumbai",
    stateOrRegion: "Maharashtra",
    country: "India",
    tagline: "Harbourfront heritage, art deco & fine dining",
    bestTime: "Nov – Feb",
    image:
      "https://images.pexels.com/photos/36874543/pexels-photo-36874543.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    aliases: ["mumbai", "bombay", "colaba", "bandra"],
    popularAreas: ["Colaba", "Kala Ghoda", "Bandra West", "Worli", "Juhu"],
    iataCode: "BOM",
  },
  {
    slug: "bengaluru",
    city: "Bengaluru",
    stateOrRegion: "Karnataka",
    country: "India",
    tagline: "Garden-city boutique suites & specialty coffee",
    bestTime: "Year-round",
    image:
      "https://images.pexels.com/photos/12387874/pexels-photo-12387874.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    aliases: ["bengaluru", "bangalore", "indiranagar", "lavelle road"],
    popularAreas: ["Lavelle Road", "Indiranagar", "MG Road", "Koramangala"],
    iataCode: "BLR",
  },
  {
    slug: "dubai",
    city: "Dubai",
    stateOrRegion: "Dubai",
    country: "United Arab Emirates",
    tagline: "Travertine beachfront resorts & desert twilight",
    bestTime: "Nov – Mar",
    image: "/images/hotel-dubai.jpg",
    aliases: ["dubai", "uae", "palm jumeirah", "downtown dubai"],
    popularAreas: ["Palm Jumeirah", "Downtown", "Jumeirah", "Dubai Marina"],
    iataCode: "DXB",
  },
  {
    slug: "bali",
    city: "Bali",
    stateOrRegion: "Bali",
    country: "Indonesia",
    tagline: "Canopy pool villas, rice terraces & slow wellness",
    bestTime: "Apr – Oct",
    image: "/images/hotel-bali.jpg",
    aliases: ["bali", "ubud", "seminyak", "uluwatu", "canggu", "indonesia"],
    popularAreas: ["Ubud", "Sayan Ridge", "Uluwatu", "Seminyak", "Canggu"],
    iataCode: "DPS",
  },
];

export function resolveDestinationMeta(
  input: string
): DestinationMeta | undefined {
  const normalized = decodeURIComponent(input)
    .trim()
    .toLowerCase()
    .replace(/-/g, " ");
  return CURATED_DESTINATIONS.find(
    (d) =>
      d.slug === normalized.replace(/\s+/g, "-") ||
      d.city.toLowerCase() === normalized ||
      d.aliases.includes(normalized)
  );
}

export const PARTNER_BADGE_STYLES: Record<
  string,
  { short: string; dot: string }
> = {
  Agoda: { short: "Agoda", dot: "#C85A32" },
  "Booking.com": { short: "Booking.com", dot: "#1B4332" },
  "Trip.com": { short: "Trip.com", dot: "#2B5B84" },
  "MakeMyTrip Partner": { short: "MakeMyTrip", dot: "#B8860B" },
};

export const COMMON_AMENITIES = [
  "Swimming Pool",
  "Free Wi-Fi",
  "Spa & Wellness",
  "Free Breakfast",
  "Restaurant",
  "Airport Transfer",
  "Mountain View",
  "Lake View",
  "Beach Access",
  "Private Pool",
  "Fitness Centre",
  "Parking",
  "Pet Friendly",
  "Yoga Deck",
  "Bonfire",
  "Butler Service",
] as const;

export const GUIDE_CATEGORIES = [
  "All",
  "Weekend Escape",
  "Budget Guide",
  "Honeymoon & Stays",
  "Adventure",
] as const;
