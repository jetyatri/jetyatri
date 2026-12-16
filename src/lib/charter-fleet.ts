import type { CharterCategoryValue } from "@/lib/types";

export interface CharterFleetItem {
  id: string;
  name: string;
  tier: string;
  category: CharterCategoryValue;
  capacity: string;
  maxPassengers: number;
  rangeOrUsage: string;
  cruiseOrSpec: string;
  luggage: string;
  indicativeRateInr: number;
  rateUnit: string;
  idealFor: string[];
  popularRoutes: string[];
  highlights: string[];
  description: string;
  image: string;
  fallbackImage: string;
  baseHubs: string[];
}

export interface CharterRouteEstimate {
  id: string;
  category: CharterCategoryValue;
  origin: string;
  destination: string;
  duration: string;
  recommendedClass: string;
  indicativeFromInr: number;
  notes: string;
}

export interface CharterPillar {
  category: CharterCategoryValue;
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  startingFromInr: number;
  rateUnit: string;
  image: string;
  tiers: { label: string; detail: string }[];
  useCases: string[];
}

export const CHARTER_PILLARS: CharterPillar[] = [
  {
    category: "PRIVATE_JET",
    eyebrow: "01 · Fixed-Wing Aviation",
    title: "Private Jets",
    subtitle: "Light, Midsize & Heavy Long-Range Aircraft",
    description:
      "Bypass commercial terminals with DGCA-compliant NSOP and international partner jets. Tailored for boardroom roadshows, discreet family holidays, destination weddings, and direct India–Gulf or Southeast Asia hops.",
    startingFromInr: 225000,
    rateUnit: "per flying hour",
    image: "/images/prive-jet.jpg",
    tiers: [
      {
        label: "Light Jets (4–6 pax)",
        detail: "Phenom 100EV / Citation CJ2+ for brisk 1.5–3 hr domestic sectors",
      },
      {
        label: "Midsize Jets (7–9 pax)",
        detail: "Hawker 850XP / Citation XLS+ with stand-up comfort & galley",
      },
      {
        label: "Heavy & Long-Range (10–16 pax)",
        detail: "Challenger 605 / Legacy 650 / Global 6000 for Dubai, Bali & Europe",
      },
    ],
    useCases: [
      "Corporate & C-suite multi-city circuits",
      "VIP & family leisure escapes",
      "Destination wedding guest shuttles",
      "Direct international non-stop charters",
    ],
  },
  {
    category: "HELICOPTER",
    eyebrow: "02 · Rotary-Wing Mobility",
    title: "Helicopter Charters",
    subtitle: "Single-Engine & Twin-Engine Executive Rotorcraft",
    description:
      "Reach remote Himalayan shrines, hillside estates, and private resort helipads in a fraction of road time. Operated with seasoned high-altitude and VVIP-rated pilots, curated ground coordination, and weather-monitored dispatch.",
    startingFromInr: 115000,
    rateUnit: "per flying hour",
    image: "/images/prive-helicopter.jpg",
    tiers: [
      {
        label: "Single-Engine (4–5 pax)",
        detail: "Airbus H125 / Bell 407 for scenic valleys, transfers & yatra hops",
      },
      {
        label: "Twin-Engine VIP (6–7 pax)",
        detail: "AgustaWestland AW109 / Bell 429 for executive & enhanced-margin flights",
      },
      {
        label: "Pilgrimage & Aerial",
        detail: "Char Dham, Do Dham, Kedarnath, Vaishno Devi & resort flower drops",
      },
    ],
    useCases: [
      "Char Dham & Do Dham sacred yatra circuits",
      "Airport-to-resort scenic transfers (Mumbai–Alibaug, Kochi–Munnar)",
      "Wedding baraat arrivals & floral showers",
      "Estate, industrial & film-location recce",
    ],
  },
  {
    category: "LUXURY_CAR",
    eyebrow: "03 · Ground Chauffeur & Exotics",
    title: "Luxury & Exotic Cars",
    subtitle: "Chauffeur-Driven Sedans, Flagship SUVs & Wedding Fleet",
    description:
      "Seamless tarmac-to-portico transfers across India’s metros and heritage capitals. Uniformed, vetted chauffeurs, bottled artisanal water, Wi-Fi-ready cabins, and spotless late-model vehicles curated for executives and grand celebrations.",
    startingFromInr: 18500,
    rateUnit: "per 8 hr / 80 km",
    image: "/images/prive-car.jpg",
    tiers: [
      {
        label: "Executive & Flagship Sedans",
        detail: "Mercedes-Benz S-Class, BMW 7 Series & Mercedes-Maybach S580",
      },
      {
        label: "Flagship Luxury SUVs",
        detail: "Range Rover Autobiography LWB, Mercedes GLS & Defender 110",
      },
      {
        label: "Wedding & VIP Marques",
        detail: "Rolls-Royce Ghost, Bentley Flying Spur & curated multi-car convoys",
      },
    ],
    useCases: [
      "FBO / private-jet tarmac-side pickups",
      "Royal wedding bride, groom & family convoys",
      "Diplomatic & corporate delegation transport",
      "Intercity scenic drives (Delhi–Jaipur, Mumbai–Pune, Jaipur–Udaipur)",
    ],
  },
];

export const CHARTER_FLEET: CharterFleetItem[] = [
  {
    id: "phenom-300e",
    name: "Embraer Phenom 300E",
    tier: "Light Jet",
    category: "PRIVATE_JET",
    capacity: "6 – 7 Passengers",
    maxPassengers: 7,
    rangeOrUsage: "3,650 km range",
    cruiseOrSpec: "839 km/h cruise",
    luggage: "6–8 soft/cabin bags",
    indicativeRateInr: 265000,
    rateUnit: "per flying hour",
    idealFor: ["Weekend Goa & Udaipur hops", "Executive day-returns", "Short-runway airports"],
    popularRoutes: ["Mumbai → Goa (55 min)", "Delhi → Udaipur (1 hr 10 min)", "Bengaluru → Hyderabad (1 hr)"],
    highlights: ["Quiet leather club-four cabin", "Private enclosed lavatory", "Refreshment galley & Wi-Fi ready"],
    description:
      "India’s benchmark light jet pairing nimble regional airport access with an airy, sunlit cabin, generous baggage hold, and effortless cruise speed.",
    image: "/images/prive-jet.jpg",
    fallbackImage: "/images/prive-jet.jpg",
    baseHubs: ["Mumbai", "Delhi", "Bengaluru"],
  },
  {
    id: "citation-cj2",
    name: "Cessna Citation CJ2+",
    tier: "Entry Light Jet",
    category: "PRIVATE_JET",
    capacity: "5 – 6 Passengers",
    maxPassengers: 6,
    rangeOrUsage: "2,850 km range",
    cruiseOrSpec: "765 km/h cruise",
    luggage: "5–6 cabin bags",
    indicativeRateInr: 225000,
    rateUnit: "per flying hour",
    idealFor: ["Cost-smart corporate hops", "Couple & small-family getaways", "Tier-2 industrial cities"],
    popularRoutes: ["Delhi → Jaipur (40 min)", "Mumbai → Pune / Nashik", "Delhi → Dehradun (45 min)"],
    highlights: ["Rapid 15-minute FBO boarding", "Low fuel-burn efficiency", "Executive fold-out tables"],
    description:
      "Crisp, dependable, and ideal for brisk 45-to-120-minute sectors where saving half a day at commercial terminals makes all the difference.",
    image:
      "https://images.pexels.com/photos/20562279/pexels-photo-20562279.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    fallbackImage: "/images/prive-jet.jpg",
    baseHubs: ["Delhi", "Ahmedabad", "Mumbai"],
  },
  {
    id: "hawker-850xp",
    name: "Hawker 850XP",
    tier: "Midsize Jet",
    category: "PRIVATE_JET",
    capacity: "8 Passengers",
    maxPassengers: 8,
    rangeOrUsage: "4,600 km range",
    cruiseOrSpec: "800 km/h cruise",
    luggage: "8–10 medium bags",
    indicativeRateInr: 360000,
    rateUnit: "per flying hour",
    idealFor: ["Pan-India leadership travel", "Family leisure charters", "India → Dubai / Maldives"],
    popularRoutes: ["Delhi → Mumbai (1 hr 55 min)", "Mumbai → Dubai (3 hr 10 min)", "Bengaluru → Goa (1 hr 05 min)"],
    highlights: ["Stand-up 5'9\" cabin height", "Dedicated flight attendant", "Hot gourmet catering galley"],
    description:
      "A perennial favourite across Indian skies offering a wide midsize cross-section, side-facing divan, enclosed aft washroom, and refined in-flight hospitality.",
    image:
      "https://images.pexels.com/photos/20562278/pexels-photo-20562278.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    fallbackImage: "/images/prive-jet.jpg",
    baseHubs: ["Delhi", "Mumbai", "Hyderabad"],
  },
  {
    id: "legacy-650-global",
    name: "Bombardier Challenger 605 / Legacy 650",
    tier: "Heavy / Long-Range Jet",
    category: "PRIVATE_JET",
    capacity: "12 – 14 Passengers",
    maxPassengers: 14,
    rangeOrUsage: "7,200 km range",
    cruiseOrSpec: "850 km/h cruise",
    luggage: "16–20 suitcases (walk-in hold)",
    indicativeRateInr: 580000,
    rateUnit: "per flying hour",
    idealFor: ["Non-stop international VIP", "Royal wedding entourages", "Overnight lie-flat comfort"],
    popularRoutes: ["Mumbai → Dubai (3 hr)", "Delhi → Bali / Singapore (5.5–6.5 hr)", "Delhi → London (tech-stop/Global)"],
    highlights: ["Three-zone whisper-quiet cabin", "Convertible berthing seats", "Walk-in accessible baggage"],
    description:
      "Commanding intercontinental range with dedicated cabin crew, bespoke dining curated to dietary preferences, and spacious lounge-and-conference seating.",
    image: "/images/prive-jet.jpg",
    fallbackImage: "/images/prive-jet.jpg",
    baseHubs: ["Mumbai", "Delhi", "Dubai"],
  },
  {
    id: "airbus-h125",
    name: "Airbus H125 (AS350 B3e)",
    tier: "Single-Engine Helicopter",
    category: "HELICOPTER",
    capacity: "4 – 5 Passengers",
    maxPassengers: 5,
    rangeOrUsage: "630 km · High-altitude rated",
    cruiseOrSpec: "245 km/h cruise",
    luggage: "Soft duffels (up to 5 kg/pax on yatra)",
    indicativeRateInr: 115000,
    rateUnit: "per flying hour",
    idealFor: ["Char Dham & Kedarnath yatra", "Himalayan scenic hops", "Hill-station resort transfers"],
    popularRoutes: ["Dehradun → Kedarnath / Badrinath", "Chandigarh → Manali / Shimla", "Kochi → Munnar"],
    highlights: ["Unmatched hot-and-high performance", "Panoramic unobstructed visibility", "Experienced mountain crew"],
    description:
      "The world’s trusted high-altitude single-engine rotorcraft, purpose-suited for Uttarakhand pilgrimage circuits, Himachal valleys, and crisp scenic transfers.",
    image: "/images/prive-helicopter.jpg",
    fallbackImage: "/images/prive-helicopter.jpg",
    baseHubs: ["Dehradun", "Delhi", "Kochi"],
  },
  {
    id: "agusta-aw109",
    name: "AgustaWestland AW109 GrandNew",
    tier: "Twin-Engine VIP Helicopter",
    category: "HELICOPTER",
    capacity: "6 Passengers",
    maxPassengers: 6,
    rangeOrUsage: "850 km · Twin-turbine",
    cruiseOrSpec: "285 km/h cruise",
    luggage: "4–6 compact cabin bags",
    indicativeRateInr: 210000,
    rateUnit: "per flying hour",
    idealFor: ["VVIP corporate transfers", "Palace wedding arrivals", "Coastal & metro helipad hops"],
    popularRoutes: ["Mumbai (Juhu) → Alibaug (15 min)", "Mumbai → Avas / Lonavala (25 min)", "Jaipur → Udaipur / Ranthambore"],
    highlights: ["Twin-engine IFR safety margin", "Italian leather sound-dampened cabin", "Air-conditioned club seating"],
    description:
      "Sleek Italian styling paired with twin-turbine assurance, favoured by executives, luxury resort guests, and discerning families for swift point-to-point arrivals.",
    image: "/images/prive-helicopter.jpg",
    fallbackImage: "/images/prive-helicopter.jpg",
    baseHubs: ["Mumbai", "Bengaluru", "Delhi"],
  },
  {
    id: "bell-429",
    name: "Bell 429 GlobalRanger",
    tier: "Twin-Engine Executive",
    category: "HELICOPTER",
    capacity: "6 – 7 Passengers",
    maxPassengers: 7,
    rangeOrUsage: "720 km · Twin-turbine",
    cruiseOrSpec: "273 km/h cruise",
    luggage: "5–6 soft bags",
    indicativeRateInr: 235000,
    rateUnit: "per flying hour",
    idealFor: ["Executive group charters", "Private estate & pilgrimage tours", "Special-occasion aerial trips"],
    popularRoutes: ["Bengaluru → Coorg / Kabini (45 min)", "Delhi → Agra / Jaipur", "Dehradun → Do Dham VIP"],
    highlights: ["Wide flat-floor cabin", "Dual-pilot operation", "Smooth four-blade rotor ride"],
    description:
      "Generous headroom, low cabin vibration, and effortless boarding make the Bell 429 a refined choice for multi-stop family and executive rotorcraft itineraries.",
    image: "/images/prive-helicopter.jpg",
    fallbackImage: "/images/prive-helicopter.jpg",
    baseHubs: ["Delhi", "Mumbai", "Bengaluru"],
  },
  {
    id: "maybach-s580",
    name: "Mercedes-Maybach S580 / S-Class",
    tier: "Flagship Luxury Sedan",
    category: "LUXURY_CAR",
    capacity: "3 Passengers + Chauffeur",
    maxPassengers: 3,
    rangeOrUsage: "8 hr / 80 km or Airport / Outstation",
    cruiseOrSpec: "Executive rear lounge",
    luggage: "3 large suitcases",
    indicativeRateInr: 28000,
    rateUnit: "per 8 hr / 80 km",
    idealFor: ["Tarmac-to-hotel VIP transfers", "C-suite roadshows", "Anniversary & luxury evenings"],
    popularRoutes: ["Mumbai FBO → Colaba / BKC", "Delhi → Jaipur Expressway", "Bengaluru Airport → Lavelle Rd"],
    highlights: ["Reclining massage rear seats", "Acoustic laminated privacy glass", "Uniformed English-speaking chauffeur"],
    description:
      "Whisper-quiet sanctuary on Indian avenues, equipped with calf-rest executive seating, ambient lighting, and punctual chauffeur protocol tailored to flight schedules.",
    image: "/images/prive-car.jpg",
    fallbackImage: "/images/prive-car.jpg",
    baseHubs: ["Mumbai", "Delhi NCR", "Bengaluru", "Jaipur", "Hyderabad", "Goa"],
  },
  {
    id: "range-rover-lwb",
    name: "Range Rover Autobiography LWB",
    tier: "Flagship Luxury SUV",
    category: "LUXURY_CAR",
    capacity: "3 – 4 Passengers + Chauffeur",
    maxPassengers: 4,
    rangeOrUsage: "8 hr / 80 km or Intercity Tour",
    cruiseOrSpec: "Long-wheelbase air suspension",
    luggage: "4–5 large suitcases",
    indicativeRateInr: 36000,
    rateUnit: "per 8 hr / 80 km",
    idealFor: ["Heritage palace road trips", "Hill & vineyard escapes", "VIP convoy & airport duty"],
    popularRoutes: ["Jaipur → Udaipur / Jodhpur", "Delhi → Rishikesh / Dehradun", "Goa Mopa → Assagao / South Goa"],
    highlights: ["Commanding highway poise", "Meridian surround audio", "Ample luggage & legroom"],
    description:
      "Effortlessly bridges manicured city boulevards and scenic Rajasthan or Himalayan-foothill highways with serene air-suspension composure.",
    image:
      "https://images.pexels.com/photos/29054613/pexels-photo-29054613.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    fallbackImage: "/images/prive-car.jpg",
    baseHubs: ["Delhi NCR", "Mumbai", "Jaipur", "Udaipur", "Goa", "Bengaluru"],
  },
  {
    id: "rolls-royce-ghost",
    name: "Rolls-Royce Ghost & Wedding Fleet",
    tier: "Ultra-Luxury / Wedding & VIP",
    category: "LUXURY_CAR",
    capacity: "3 Passengers + Chauffeur",
    maxPassengers: 3,
    rangeOrUsage: "Ceremonial & Full-Day Bespoke",
    cruiseOrSpec: "Starlight headliner · V12 serenity",
    luggage: "2–3 bespoke bags",
    indicativeRateInr: 95000,
    rateUnit: "per event day (8 hr)",
    idealFor: ["Royal palace weddings", "Red-carpet & gala arrivals", "Milestone celebrations"],
    popularRoutes: ["Udaipur Palace Weddings", "Jaipur & Jodhpur Celebrations", "Mumbai & Delhi NCR Galas"],
    highlights: ["Optional subtle floral styling", "Dedicated concierge coordinator", "Matching Mercedes/BMW escort fleet"],
    description:
      "Unmistakable ceremonial presence for once-in-a-lifetime entrances, coordinated seamlessly alongside matching S-Class, GLS, and luxury van convoys for family guests.",
    image: "/images/prive-car.jpg",
    fallbackImage: "/images/prive-car.jpg",
    baseHubs: ["Delhi NCR", "Mumbai", "Jaipur", "Udaipur", "Dubai"],
  },
  {
    id: "bmw-7-mercedes-e",
    name: "Mercedes-Benz E-Class LWB / BMW 5 & 7",
    tier: "Executive Chauffeur Sedan",
    category: "LUXURY_CAR",
    capacity: "3 Passengers + Chauffeur",
    maxPassengers: 3,
    rangeOrUsage: "8 hr / 80 km or Airport Transfer",
    cruiseOrSpec: "Extended-wheelbase comfort",
    luggage: "3 suitcases",
    indicativeRateInr: 18500,
    rateUnit: "per 8 hr / 80 km",
    idealFor: ["Business executives", "Airport & hotel transfers", "Multi-day wedding guest fleet"],
    popularRoutes: ["All major Indian metros", "Goa Airport → North/South Goa", "Kochi → Munnar"],
    highlights: ["Transparent GST-invoiced billing", "Live flight-tracking pickup", "Complimentary water & charging"],
    description:
      "The dependable backbone of corporate travel and luxury wedding hospitality—refined, immaculately presented, and available in coordinated multi-car packs.",
    image: "/images/prive-car.jpg",
    fallbackImage: "/images/prive-car.jpg",
    baseHubs: ["Mumbai", "Delhi NCR", "Bengaluru", "Goa", "Jaipur", "Kochi", "Hyderabad"],
  },
];

export const POPULAR_CHARTER_ROUTES: CharterRouteEstimate[] = [
  {
    id: "bom-gox",
    category: "PRIVATE_JET",
    origin: "Mumbai",
    destination: "Goa (Mopa / Dabolim)",
    duration: "55 min",
    recommendedClass: "Light Jet (Phenom 300E)",
    indicativeFromInr: 680000,
    notes: "Includes estimated positioning & standard handling; GST extra.",
  },
  {
    id: "del-udr",
    category: "PRIVATE_JET",
    origin: "New Delhi",
    destination: "Udaipur",
    duration: "1 hr 10 min",
    recommendedClass: "Light / Midsize Jet",
    indicativeFromInr: 790000,
    notes: "Popular for palace weddings & weekend heritage retreats.",
  },
  {
    id: "bom-dxb",
    category: "PRIVATE_JET",
    origin: "Mumbai",
    destination: "Dubai (DWC / DXB)",
    duration: "3 hr 10 min",
    recommendedClass: "Midsize / Heavy Jet",
    indicativeFromInr: 2450000,
    notes: "Includes VIP Al Maktoum / FBO lounge coordination.",
  },
  {
    id: "ded-chardham",
    category: "HELICOPTER",
    origin: "Dehradun (Sahastradhara)",
    destination: "Do Dham / Char Dham",
    duration: "1 – 5 days",
    recommendedClass: "Airbus H125 / Bell 407",
    indicativeFromInr: 550000,
    notes: "Do Dham same-day starts ~₹5.5L; full Char Dham curated on request.",
  },
  {
    id: "bom-alibaug",
    category: "HELICOPTER",
    origin: "Mumbai (Juhu)",
    destination: "Alibaug / Lonavala",
    duration: "15 – 25 min",
    recommendedClass: "AW109 Twin-Engine",
    indicativeFromInr: 290000,
    notes: "Skip weekend ferry queues & expressway congestion.",
  },
  {
    id: "del-jai-car",
    category: "LUXURY_CAR",
    origin: "New Delhi",
    destination: "Jaipur (via NE-4)",
    duration: "3 hr 30 min",
    recommendedClass: "Mercedes S-Class / Range Rover",
    indicativeFromInr: 42000,
    notes: "Chauffeur-driven one-way or round-trip with expressway tolls.",
  },
];

export const CHARTER_PROCESS_STEPS = [
  {
    step: "01",
    title: "Share Your Brief",
    description:
      "Submit your route, dates, passenger count, and preferred aircraft or vehicle—or write directly to jetyatri@gmail.com.",
  },
  {
    step: "02",
    title: "Curated Tail-Number Quotes",
    description:
      "Within 45 minutes (during dispatch hours), our desk shares 2–3 vetted operator options with cabin photos, crew specs, and transparent INR pricing.",
  },
  {
    step: "03",
    title: "Permits, FBO & Tailoring",
    description:
      "We coordinate DGCA/airport slots, private GA terminal access, bespoke catering, pet clearances, or wedding floral styling.",
  },
  {
    step: "04",
    title: "Seamless Departure",
    description:
      "Arrive 15–20 minutes prior to wheels-up—or meet your chauffeur curbside—with a dedicated concierge tracking every leg.",
  },
];

export const CHARTER_FAQS = [
  {
    question: "How far in advance should I book a private jet or helicopter in India?",
    answer:
      "Domestic private jets can often be mobilized in 4–6 hours subject to crew and airport slot clearance, though 3–7 days gives the widest choice of aircraft and best pricing. For Char Dham helicopter yatra, peak-season Goa/Udaipur weddings, and international permits, we recommend 2–6 weeks in advance.",
  },
  {
    question: "Are indicative charter rates all-inclusive?",
    answer:
      "Indicative rates show base flying-hour or package estimates in INR. Your formal written quote itemizes exact flight time, crew overnight charges (if any), airport landing/parking/handling fees, empty-leg repositioning, and applicable GST (18% on non-scheduled domestic charters) with zero hidden markups.",
  },
  {
    question: "Can JetYatri Privé combine a private flight with hotel stays and luxury cars?",
    answer:
      "Yes. Our concierge routinely synchronizes FBO tarmac-side Mercedes-Maybach or Range Rover pickups, helicopter transfers to hillside resorts, and curated luxury villa or heritage palace stays in a single itinerary.",
  },
  {
    question: "Do you offer empty-leg deals or multi-car wedding convoys?",
    answer:
      "Yes. Mention flexible dates or 'empty leg' in your enquiry notes for up to 30–50% savings on repositioning sectors, or share your wedding schedule for coordinated fleets of sedans, SUVs, and vintage/ultra-luxury bridal cars.",
  },
];
