import type { TravelStyleKey } from "@/lib/types";
import { resolveDestinationMeta } from "@/lib/config";
import { titleCase } from "@/lib/format";

export interface TravelStyleMeta {
  key: TravelStyleKey;
  label: string;
  shortLabel: string;
  description: string;
  weights: {
    accommodation: number;
    transport: number;
    food: number;
    activities: number;
    buffer: number;
  };
  minRecommendedPerPersonDayInr: number;
}

export const TRAVEL_STYLES: TravelStyleMeta[] = [
  {
    key: "budget",
    label: "Budget / Backpacker",
    shortLabel: "Budget",
    description: "Clean homestays, local cafés, scooters & shared transit, high-value trails.",
    weights: {
      accommodation: 0.34,
      transport: 0.20,
      food: 0.22,
      activities: 0.14,
      buffer: 0.10,
    },
    minRecommendedPerPersonDayInr: 2200,
  },
  {
    key: "couple",
    label: "Couple / Getaway",
    shortLabel: "Couple",
    description: "Boutique stays, sunset dining, scenic private rides & intimate experiences.",
    weights: {
      accommodation: 0.44,
      transport: 0.15,
      food: 0.20,
      activities: 0.13,
      buffer: 0.08,
    },
    minRecommendedPerPersonDayInr: 4500,
  },
  {
    key: "family",
    label: "Family",
    shortLabel: "Family",
    description: "Spacious resorts with breakfast, comfortable cabs, relaxed kid-friendly pacing.",
    weights: {
      accommodation: 0.42,
      transport: 0.18,
      food: 0.19,
      activities: 0.11,
      buffer: 0.10,
    },
    minRecommendedPerPersonDayInr: 3600,
  },
  {
    key: "luxury",
    label: "Luxury",
    shortLabel: "Luxury",
    description: "Heritage palaces & pool villas, chauffeur transfers, tasting menus & spa rituals.",
    weights: {
      accommodation: 0.50,
      transport: 0.14,
      food: 0.16,
      activities: 0.12,
      buffer: 0.08,
    },
    minRecommendedPerPersonDayInr: 10500,
  },
];

export function normalizeTravelStyle(raw?: string | null): TravelStyleKey {
  const v = (raw || "").toLowerCase().trim();
  if (v.includes("budget") || v.includes("backpack")) return "budget";
  if (v.includes("family")) return "family";
  if (v.includes("lux")) return "luxury";
  return "couple";
}

export interface BudgetCategoryItem {
  key: "accommodation" | "transport" | "food" | "activities" | "buffer";
  label: string;
  percentage: number;
  amountInr: number;
  perDayInr: number;
  color: string;
  note: string;
}

export interface PlannerDaySlot {
  period: "Morning" | "Afternoon" | "Evening";
  title: string;
  detail: string;
  estimatedInr: number;
}

export interface PlannerDay {
  day: number;
  theme: string;
  slots: PlannerDaySlot[];
  stayEstimateInr: number;
  totalDayEstimateInr: number;
}

export interface TripPlanResult {
  destination: string;
  isInternational: boolean;
  totalBudgetInr: number;
  days: number;
  nights: number;
  guests: number;
  roomsNeeded: number;
  style: TravelStyleMeta;
  categories: BudgetCategoryItem[];
  nightlyStayBudgetInr: number;
  nightlyPerRoomBudgetInr: number;
  perPersonTotalInr: number;
  perPersonPerDayInr: number;
  feasibility: {
    level: "comfortable" | "balanced" | "tight";
    headline: string;
    advice: string;
    suggestedMinBudgetInr: number;
  };
  itinerary: PlannerDay[];
  localTips: string[];
}

interface DayTemplate {
  theme: string;
  morning: [string, string];
  afternoon: [string, string];
  evening: [string, string];
}

const CITY_ITINERARIES: Record<string, { days: DayTemplate[]; tips: string[] }> = {
  goa: {
    days: [
      {
        theme: "Arrival, Laterite Lanes & Coastal Sunset",
        morning: ["Check-in & Assagao / Fontainhas stroll", "Ease into Goa with specialty pour-over coffee, pastel Portuguese-era verandas, and leafy banyan lanes."],
        afternoon: ["Traditional Goan fish thali & pool siesta", "Savour kokum sol kadhi, crisp rava fry, and slow hours by your property pool away from midday heat."],
        evening: ["Ashwem or Palolem golden-hour walk", "Watch fishing boats return at dusk, followed by candlelit coastal wood-fired dining."],
      },
      {
        theme: "Heritage Quarters, Spice & Backwaters",
        morning: ["Old Goa basilicas & Divar Island ferry", "Cross the Mandovi on a quiet local ferry for emerald paddy views and unhurried heritage churches."],
        afternoon: ["Panjim Latin Quarter & artisan boutiques", "Browse hand-painted azulejo tiles, independent bookshops, and classic Goan-Catholic bakeries."],
        evening: ["Sundowner overlooking Chapora / Mandovi", "Enjoy live acoustic music, local feni botanicals, and small plates along the riverfront."],
      },
      {
        theme: "Coves, Kayaking & Design Cafés",
        morning: ["Early mangrove kayaking or paddleboarding", "Glide through calm backwaters or head to quiet Cabo de Rama / Butterfly Beach cliffs before crowds arrive."],
        afternoon: ["Long shaded courtyard lunch & spa", "Book an Ayurvedic abhyanga massage or unwind with fresh tropical bowls and cold-pressed juices."],
        evening: ["Night market & farewell seafood grill", "Pick up cashew feni, kokum cordial, and linen wear before a relaxed beachfront dinner."],
      },
      {
        theme: "South Goa Serenity & Slow Departure",
        morning: ["Sunrise walk at Agonda or Betalbatim", "Take in soft golden sand, pine-fringed shoreline, and an unhurried seaside breakfast."],
        afternoon: ["Chandor heritage mansion or craft stop", "Explore centuries-old Indo-Portuguese architecture and stock up on roasted Goan cashews."],
        evening: ["Sunset cliff lookout & transfer", "Wrap up with iced kokum cooler before heading to Mopa (GOX) or Dabolim (GOI)."],
      },
    ],
    tips: [
      "Mopa (GOX) suits North Goa (Assagao, Morjim, Anjuna); Dabolim (GOI) is quicker for South Goa.",
      "Pre-book GoaMiles or a dedicated cab for late-night airport rides; scooters run ₹400–₹600/day.",
      "Compare refundable vs. breakfast-included OTA rates—resort breakfasts easily save ₹1,200+/day for two.",
    ],
  },
  udaipur: {
    days: [
      {
        theme: "Lake Pichola & Old City Splendour",
        morning: ["City Palace complex & crystal balconies", "Arrive right at opening for luminous morning light over the courtyards, peacock mosaics, and Aravalli skyline."],
        afternoon: ["Jagdish Temple & miniature-art lanes", "Enjoy a Mewari thali and watch master artisans paint fine natural-pigment Pichwai miniatures."],
        evening: ["Sunset boat ride & Bagore Ki Haveli", "Cruise past Jag Mandir as palace lamps flicker on, then dine on a rooftop facing Lake Pichola."],
      },
      {
        theme: "Gardens, Fateh Sagar & Monsoon Palace",
        morning: ["Saheliyon-ki-Bari & quiet ghat coffee", "Stroll marble lotus fountains and shaded pavilions before relaxing near Ambrai Ghat."],
        afternoon: ["Shilpgram craft village or palace spa", "Shop terracotta, hand-block textiles, and silverwork, or retreat for a rose-and-sandalwood spa session."],
        evening: ["Sajjangarh (Monsoon Palace) sunset", "Drive up the forested ridge for panoramic views across all of Udaipur’s shimmering lakes."],
      },
      {
        theme: "Badi Lake Ridge & Heritage Excursion",
        morning: ["Bahubali Hills sunrise hike", "A short 20-minute climb rewards you with tranquil vistas over Badi Lake’s horseshoe bend."],
        afternoon: ["Eklingji & Nagda temples (or Kumbhalgarh)", "Discover exquisitely carved 10th-century sandstone shrines tucked north of the city."],
        evening: ["Candlelit courtyard tasting dinner", "Savour laal maas or royal vegetarian gatte and dal baati churma with live folk strings."],
      },
    ],
    tips: [
      "Old City lanes are narrow—use electric autos between ghats and keep your hotel cab for ridge drives.",
      "Book Lake Pichola sunset boat slots 24 hours ahead between November and February.",
      "Pair Udaipur with a 4-hour scenic drive to Jodhpur or a quick private charter from Delhi/Mumbai.",
    ],
  },
  jaipur: {
    days: [
      {
        theme: "Pink City Icons & Courtyard Dining",
        morning: ["Hawa Mahal sunrise & Jantar Mantar", "Catch amber light on the honeycomb façade, then tour the UNESCO astronomical observatory."],
        afternoon: ["City Palace & Johari Bazaar textiles", "Browse block-printed quilts, lac bangles, and contemporary Jaipur design stores in C-Scheme."],
        evening: ["Rooftop chai & heritage haveli dinner", "Unwind beneath sandstone arches with warm Rajasthani hospitality and traditional thali dining."],
      },
      {
        theme: "Amer Fort, Stepwells & Nahargarh Dusk",
        morning: ["Amer Fort & Panna Meena ka Kund", "Walk the Sheesh Mahal mirror palace early, then pause at the symmetrical 16th-century stepwell."],
        afternoon: ["Anokhi Museum & Jal Mahal promenade", "Explore living hand-block printing traditions and linger over a shaded garden lunch."],
        evening: ["Nahargarh Fort sunset & modern bistro", "Watch the entire Pink City glow below the Aravalli ramparts before a relaxed supper."],
      },
      {
        theme: "Artisan Craft, Albert Hall & Slow Morning",
        morning: ["Patrika Gate & Albert Hall Museum", "Photograph painted colonnades and stroll Ram Niwas Garden in crisp morning air."],
        afternoon: ["Blue pottery workshop & Sanganer/Bagru", "Try your hand at Jaipur’s signature quartz pottery or visit a family-run natural-dye studio."],
        evening: ["Courtyard folk music & souvenir walk", "Pick up artisanal masala chai, juttis, and brassware before wrapping up your stay."],
      },
    ],
    tips: [
      "Buy the Jaipur Composite Monument Ticket if visiting Amer, Hawa Mahal, Jantar Mantar, and Albert Hall within 2 days.",
      "The Delhi–Mumbai Expressway (NE-4) cuts Delhi–Jaipur driving time to roughly 3.5 hours.",
      "Start fort visits by 8:00 AM to beat both excursion buses and afternoon sun.",
    ],
  },
  manali: {
    days: [
      {
        theme: "Deodar Forests & Old Manali Vibes",
        morning: ["Hadimba Devi Temple & cedar grove walk", "Breathe crisp alpine air beneath towering 300-year-old deodars before breakfast."],
        afternoon: ["Old Manali cafés & Manu Temple lane", "Sample freshly baked apple crumble, Himachali siddu, and browse woollen shawls along the stream."],
        evening: ["Chalet bonfire & stargazing", "Warm up with spiced kahwa and hearty mountain supper beside a crackling firepit."],
      },
      {
        theme: "Solang Valley, Atal Tunnel & Sissu",
        morning: ["Drive through Atal Tunnel to Sissu", "Cross beneath Rohtang into dramatic Lahaul landscapes with glacial waterfalls and prayer flags."],
        afternoon: ["Solang meadow picnic & ropeway", "Take in snow-draped Pir Panjal panoramas or opt for guided seasonal paragliding/snow play."],
        evening: ["Vashisht hot springs & cozy dinner", "Soak tired legs and return to warm timber interiors for trout or vegetarian thukpa."],
      },
      {
        theme: "Naggar Castle & Apple-Orchard Trails",
        morning: ["Jogini Waterfall or Naggar heritage walk", "Visit the 500-year-old Kath-Kuni stone-and-wood Naggar Castle and Nicholas Roerich Art Gallery."],
        afternoon: ["Kullu weaving cooperative & orchard lunch", "Support local artisans crafting authentic GI-tagged Kullu shawls and enjoy farm-to-table fare."],
        evening: ["Riverside sunset & departure prep", "Listen to the Beas River rush past smooth boulders on your final Himalayan evening."],
      },
    ],
    tips: [
      "Check Lahaul/Atal Tunnel weather advisories between December and March; carry layered thermals year-round.",
      "Staying in Old Manali, Prini, or Naggar avoids Mall Road traffic and offers far better valley views.",
      "Confirm heating/electric-blanket inclusions when comparing winter hotel deals.",
    ],
  },
  munnar: {
    days: [
      {
        theme: "Rolling Tea Carpets & Misty Verandas",
        morning: ["Pothamedu Viewpoint & estate walk", "Wander manicured emerald tea rows with a local planter as morning mist lifts off the ridges."],
        afternoon: ["Tea Museum & Kerala sadya lunch", "Learn orthodox tea tasting and feast on banana-leaf appam, stew, avial, and red rice."],
        evening: ["Kathakali / Kalaripayattu & spice tea", "Watch an intimate evening cultural performance followed by cardamom-scented dinner."],
      },
      {
        theme: "Eravikulam Peaks & Echoing Lakes",
        morning: ["Eravikulam National Park (Rajamalai)", "Spot endangered Nilgiri tahr on rolling shola grasslands framed by Anamudi peak."],
        afternoon: ["Mattupetty Dam & Kundala Lake", "Enjoy a peaceful lakeside drive bordered by eucalyptus groves and quiet picnic spots."],
        evening: ["Ayurvedic foot ritual & plantation dusk", "Relax on a teakwood balcony wrapped in cool 15°C highland air."],
      },
      {
        theme: "Kolukkumalai Sunrise & Spice Gardens",
        morning: ["Sunrise jeep trail or Top Station", "Witness clouds drifting below the Western Ghats from one of South India’s highest viewpoints."],
        afternoon: ["Organic cardamom & pepper estate tour", "Pick up single-estate black pepper, green cardamom, vanilla pods, and homemade dark chocolate."],
        evening: ["Slow drive back & farewell supper", "Savour Malabar roast dishes and freshly brewed single-origin Munnar tea."],
      },
    ],
    tips: [
      "Eravikulam closes briefly during the Feb–Mar Nilgiri tahr calving season—verify before booking.",
      "Kochi (COK) is ~3.5–4 hours by scenic winding road; book a comfortable sedan or SUV for families.",
      "Pack a light rain shell even in crisp winter months; evening temperatures dip pleasantly.",
    ],
  },
  rishikesh: {
    days: [
      {
        theme: "Ganges Serenity, Bridges & Evening Aarti",
        morning: ["Sunrise yoga & riverside pranayama", "Begin beside the emerald Ganges with guided breathwork and a wholesome Tapovan smoothie bowl."],
        afternoon: ["Beatles Ashram (Chaurasi Kutia) & cafés", "Explore mossy meditation domes, forest murals, and quiet book-lined vegetarian cafés."],
        evening: ["Parmarth Niketan Ganga Aarti", "Experience luminous brass lamps, temple chants, and floating marigold diyas along the ghat."],
      },
      {
        theme: "White-Water Rapids & Foothill Trails",
        morning: ["Shivpuri–Rishikesh river rafting", "Tackle exhilarating Grade II–III rapids with certified guides (or choose a calm sunrise nature float)."],
        afternoon: ["Neer Garh waterfall & Ayurvedic lunch", "Cool off on a short forested hike and recharge with sattvic Garhwali thali."],
        evening: ["Sound-healing session & riverside dinner", "Unwind with Himalayan singing bowls and warm herbal infusions overlooking the valley."],
      },
      {
        theme: "Kunjapuri Sunrise & Wellness Wrap-Up",
        morning: ["Kunjapuri Devi sunrise panorama", "Drive up before dawn to watch golden light ignite Swargarohini and Chaukhamba snow peaks."],
        afternoon: ["Abhyanga spa & artisan market stroll", "Shop essential oils, copper bottles, and organic Uttarakhand honey near Ram Jhula."],
        evening: ["Quiet ghat reflection & transfer", "Depart refreshed via Jolly Grant Airport (DED), just 45 minutes away."],
      },
    ],
    tips: [
      "Rishikesh is a strictly vegetarian, alcohol-free spiritual town—embrace its remarkable café and wellness scene.",
      "Rafting operates roughly mid-September to June and pauses during peak monsoon.",
      "Jolly Grant (DED) also serves as the gateway for our Dehradun Char Dham helicopter charters.",
    ],
  },
  mumbai: {
    days: [
      {
        theme: "Colaba Heritage, Art & Marine Drive",
        morning: ["Gateway of India & Kala Ghoda walk", "Explore Victorian-Gothic & Indo-Saracenic façades, galleries, and an iconic Irani café breakfast."],
        afternoon: ["CSMVS Museum & design boutiques", "Dive into coastal history, then grab a refined regional coastal lunch in Fort or Colaba."],
        evening: ["Marine Drive sunset & cocktail supper", "Watch the Queen’s Necklace light up beside Art Deco landmarks before dining at a landmark table."],
      },
      {
        theme: "Bandra Villages, Sea Link & Modern Dining",
        morning: ["Ranwar Village murals & Pali Hill coffee", "Wander charming East Indian cottages, leafy bakeries, and artisan concept stores."],
        afternoon: ["Bandra Fort & coastal tasting menu", "Take in Bandra–Worli Sea Link views and sample Mumbai’s celebrated contemporary Indian kitchens."],
        evening: ["NCPA / Prithvi Theatre & late dessert", "Catch live theatre or jazz and finish with classic artisanal gelato or filter kaapi."],
      },
    ],
    tips: [
      "Use the Mumbai Coastal Road and Sea Link to cut South Mumbai–Bandra travel times dramatically.",
      "Reserve top Kala Ghoda and Bandra restaurants 3–5 days in advance for weekend evenings.",
      "Carry an umbrella June–September; November–February delivers golden breezy evenings.",
    ],
  },
  bengaluru: {
    days: [
      {
        theme: "Cubbon Canopy, Filter Kaapi & Lavelle Road",
        morning: ["Cubbon Park walk & classic darshini", "Stroll under rain trees followed by crisp masala dosa and steaming brass-davara filter coffee."],
        afternoon: ["MAP / NGMA art visit & UB City", "Tour South Asia’s vibrant modern art collections and browse leafy Lavelle Road boutiques."],
        evening: ["Indiranagar microbrewery & dinner", "Enjoy Bengaluru’s cool evening breeze over craft pours and inventive South Indian small plates."],
      },
      {
        theme: "Botanical Heritage & Coffee Roasteries",
        morning: ["Lalbagh Glass House & Basavanagudi", "Explore centuries-old botanical gardens and tranquil heritage temple streets."],
        afternoon: ["Specialty coffee cupping & bookstore crawl", "Taste single-estate Chikmagalur pour-overs and browse Church Street’s legendary bookshops."],
        evening: ["Courtyard fine dining & live music", "Close the trip in a candlelit bungalow restaurant surrounded by tropical foliage."],
      },
    ],
    tips: [
      "Allow 60–75 minutes for Kempegowda Airport (BLR) transfers during weekday rush hours, or use Namma Metro in town.",
      "Weather stays pleasant year-round; a light linen jacket handles breezy evenings.",
    ],
  },
  dubai: {
    days: [
      {
        theme: "Waterfront Ease, Downtown & Fountain Glow",
        morning: ["Palm Jumeirah beach & resort pool", "Ease into Dubai with calm Arabian Gulf waters and an unhurried sunlit breakfast."],
        afternoon: ["Museum of the Future / Dubai Mall", "Explore striking contemporary architecture, cool indoor galleries, and curated shopping."],
        evening: ["Burj Khalifa dusk & fountain terrace", "Time your observation slot for sunset and linger over Levantine mezze by the water."],
      },
      {
        theme: "Old Dubai Creek & Golden Desert Dunes",
        morning: ["Al Fahidi Historic District & abra ride", "Cross Dubai Creek on a wooden abra, then wander wind-tower courtyards, spice, and gold souks."],
        afternoon: ["Conservation-reserve desert safari", "Head into amber dunes for gentle dune driving, falconry, and serene desert photography."],
        evening: ["Starlit Bedouin-style camp dinner", "Enjoy grilled specialties, Arabic coffee, and quiet skies far beyond the skyline."],
      },
      {
        theme: "Alserkal Culture, Jumeirah & Marina",
        morning: ["Alserkal Avenue art & specialty coffee", "Discover Dubai’s creative warehouse district filled with galleries, cacao roasters, and design studios."],
        afternoon: ["Madinat Jumeirah & spa unwind", "Stroll shaded sandstone waterways framing Burj Al Arab views and recharge at your resort."],
        evening: ["Dubai Marina yacht / promenade dinner", "Wrap up with sparkling skyline reflections and effortless access to DXB or DWC."],
      },
    ],
    tips: [
      "Indian passport holders with valid US/UK/EU visas may qualify for visa-on-arrival; otherwise apply for a 30-day e-visa 7–10 days prior.",
      "Use a zero-forex-markup card and grab a Nol card for crisp, economical Dubai Metro hops.",
      "Keep a small buffer for Dubai’s mandatory Tourism Dirham fee (AED 10–20/room/night) paid at check-in.",
    ],
  },
  bali: {
    days: [
      {
        theme: "Ubud Canopy, Ridge Walk & Wellness",
        morning: ["Campuhan Ridge sunrise & villa plunge", "Walk above misty river valleys before returning for a tropical fruit breakfast in your pavilion."],
        afternoon: ["Ubud Palace, Saraswati & art market", "Admire lotus ponds, carved stone gateways, and handmade rattan and teakwood crafts."],
        evening: ["Balinese flower-bath spa & jungle dinner", "Indulge in a 90-minute traditional massage and dine overlooking lantern-lit palms."],
      },
      {
        theme: "Rice Terraces, Water Temples & Coffee",
        morning: ["Tegallalang terraces & Tirta Empul", "Arrive early for serene emerald tiers and witness sacred spring-water purification rituals."],
        afternoon: ["Kintamani volcano-view lunch", "Sip Balinese highland coffee facing Mount Batur and its shimmering caldera lake."],
        evening: ["Traditional Legong dance & warung feast", "Enjoy soulful gamelan music and fragrant nasi campur or crisp duck dinner."],
      },
      {
        theme: "Uluwatu Cliffs & Oceanfront Sunset",
        morning: ["Scenic transfer south & Padang Padang", "Trade jungle mist for limestone cliffs and crystalline turquoise Indian Ocean coves."],
        afternoon: ["Cliffside day-club or quiet villa pool", "Relax with fresh coconuts and shaded daybeds high above rolling surf."],
        evening: ["Uluwatu Temple Kecak fire dance", "Watch the hypnotic sunset chant above dramatic sea cliffs, followed by Jimbaran seafood."],
      },
      {
        theme: "Seminyak / Canggu Slow Morning",
        morning: ["Beachfront stroll & artisan brunch", "Savour smoothie bowls, sourdough pastries, and breezy coastal boutiques."],
        afternoon: ["Last-minute ceramics & coffee shopping", "Pick up artisanal stoneware, botanical soaps, and Kintamani beans before flying out of DPS."],
        evening: ["Golden-hour farewell & airport drive", "Allow generous buffer time for South Bali traffic en route to Ngurah Rai Airport."],
      },
    ],
    tips: [
      "Indian travellers can obtain Indonesia’s e-VOA online and pay the Bali Tourism Levy ahead of arrival for faster immigration.",
      "Split a 5+ day trip between Ubud (jungle/culture) and Uluwatu or Seminyak (coast) to minimize driving.",
      "Hire a vetted full-day private driver (~₹3,200–₹4,200/day) for Ubud and temple excursions.",
    ],
  },
};

function buildGenericDay(destination: string, day: number, totalDays: number): DayTemplate {
  if (day === 1) {
    return {
      theme: `Arrival & First Impressions of ${destination}`,
      morning: [
        `Check-in & neighbourhood orientation`,
        `Settle into your ${destination} stay, refresh, and grab local coffee or tea along the nearest heritage or café lane.`,
      ],
      afternoon: [
        `Signature regional lunch & gentle stroll`,
        `Taste ${destination}’s beloved local dishes and visit a nearby landmark park, museum, or promenade at an easy pace.`,
      ],
      evening: [
        `Golden-hour viewpoint & welcome dinner`,
        `Catch sunset over the skyline, waterfront, or hills, followed by a relaxed dinner showcasing regional flavours.`,
      ],
    };
  }
  if (day === totalDays) {
    return {
      theme: `Slow Morning, Craft Markets & Departure`,
      morning: [
        `Unhurried breakfast & favourite corner`,
        `Revisit a scenic walking route or enjoy your property’s pool, veranda, or wellness lounge before check-out.`,
      ],
      afternoon: [
        `Artisan bazaar & keepsake lunch`,
        `Browse local textiles, spices, and specialty foods in ${destination} before a lingering farewell meal.`,
      ],
      evening: [
        `Sunset refreshment & onward transfer`,
        `Leave with a comfortable buffer for your station, airport, or private chauffeur departure.`,
      ],
    };
  }
  const variants: DayTemplate[] = [
    {
      theme: `Iconic Landmarks & Cultural Quarter`,
      morning: [
        `Early visit to ${destination}’s flagship sight`,
        `Beat midday crowds and warm light at the premier fort, sanctuary, temple, or architectural highlight.`,
      ],
      afternoon: [
        `Old-quarter walk & curated lunch`,
        `Explore artisan workshops, galleries, and historic alleys paired with a well-reviewed mid-day meal.`,
      ],
      evening: [
        `Evening performance or rooftop dining`,
        `Take in local music, a waterfront promenade, and a memorable dinner tailored to your travel style.`,
      ],
    },
    {
      theme: `Nature Escape, Scenic Drive & Wellness`,
      morning: [
        `Outskirts trail, lake, or viewpoint`,
        `Head 30–60 minutes outside central ${destination} for crisp air, panoramic landscapes, and quiet photography.`,
      ],
      afternoon: [
        `Farm-to-table lunch & afternoon recharge`,
        `Enjoy a scenic lunch followed by a restorative spa treatment, café reading, or poolside rest.`,
      ],
      evening: [
        `Local night market & casual tasting`,
        `Sample authentic street-to-table specialties and soak up ${destination}’s evening atmosphere.`,
      ],
    },
  ];
  return variants[(day - 2) % variants.length];
}

export function calculateTripPlan(input: {
  destination: string;
  totalBudgetInr: number;
  days: number;
  guests: number;
  style: TravelStyleKey;
}): TripPlanResult {
  const cleanDestRaw = input.destination.trim() || "Goa";
  const meta = resolveDestinationMeta(cleanDestRaw);
  const destination = meta ? meta.city : titleCase(cleanDestRaw);
  const isInternational = meta
    ? meta.country.toLowerCase() !== "india"
    : ["singapore", "thailand", "bangkok", "phuket", "maldives", "vietnam", "london", "paris", "tokyo", "sri lanka", "abu dhabi"].some((c) =>
        cleanDestRaw.toLowerCase().includes(c)
      );

  const totalBudgetInr = Math.max(5000, Math.min(5_000_000, Math.round(input.totalBudgetInr || 45000)));
  const days = Math.max(1, Math.min(14, Math.round(input.days || 4)));
  const nights = Math.max(1, days === 1 ? 1 : days - 1);
  const guests = Math.max(1, Math.min(12, Math.round(input.guests || 2)));
  const roomsNeeded = Math.max(1, Math.ceil(guests / 2));

  const style =
    TRAVEL_STYLES.find((s) => s.key === input.style) ?? TRAVEL_STYLES[1];

  const accommodation = Math.round(totalBudgetInr * style.weights.accommodation);
  const transport = Math.round(totalBudgetInr * style.weights.transport);
  const food = Math.round(totalBudgetInr * style.weights.food);
  const activities = Math.round(totalBudgetInr * style.weights.activities);
  // Ensure exact sum equals totalBudgetInr
  const buffer = Math.max(
    0,
    totalBudgetInr - (accommodation + transport + food + activities)
  );

  const nightlyStayBudgetInr = Math.round(accommodation / nights);
  const nightlyPerRoomBudgetInr = Math.round(nightlyStayBudgetInr / roomsNeeded);

  const categories: BudgetCategoryItem[] = [
    {
      key: "accommodation",
      label: "Accommodation",
      percentage: Math.round(style.weights.accommodation * 100),
      amountInr: accommodation,
      perDayInr: nightlyStayBudgetInr,
      color: "#1B4332",
      note: `${nights} ${nights === 1 ? "night" : "nights"} · ${roomsNeeded} ${roomsNeeded === 1 ? "room" : "rooms"}`,
    },
    {
      key: "food",
      label: "Food & Dining",
      percentage: Math.round(style.weights.food * 100),
      amountInr: food,
      perDayInr: Math.round(food / days),
      color: "#C85A32",
      note: `Meals, cafés & water for ${guests}`,
    },
    {
      key: "transport",
      label: "Local Transport",
      percentage: Math.round(style.weights.transport * 100),
      amountInr: transport,
      perDayInr: Math.round(transport / days),
      color: "#B8860B",
      note: "Airport transfers, cabs or rentals",
    },
    {
      key: "activities",
      label: "Sightseeing & Activities",
      percentage: Math.round(style.weights.activities * 100),
      amountInr: activities,
      perDayInr: Math.round(activities / days),
      color: "#4A7C59",
      note: "Entry tickets, tours & experiences",
    },
    {
      key: "buffer",
      label: "Buffer & Misc.",
      percentage: Math.max(
        1,
        100 -
          Math.round(style.weights.accommodation * 100) -
          Math.round(style.weights.food * 100) -
          Math.round(style.weights.transport * 100) -
          Math.round(style.weights.activities * 100)
      ),
      amountInr: buffer,
      perDayInr: Math.round(buffer / days),
      color: "#8C7A6B",
      note: "Tips, shopping, taxes & surprises",
    },
  ];

  const intlMultiplier = isInternational ? 1.55 : 1;
  const suggestedMinBudgetInr = Math.round(
    (style.minRecommendedPerPersonDayInr * intlMultiplier * guests * days) / 500
  ) * 500;

  const ratio = totalBudgetInr / Math.max(1, suggestedMinBudgetInr);
  const feasibility: TripPlanResult["feasibility"] =
    ratio >= 1.15
      ? {
          level: "comfortable",
          headline: `Comfortable ${style.shortLabel.toLowerCase()} budget for ${destination}`,
          advice: `Your nightly cap of ₹${nightlyPerRoomBudgetInr.toLocaleString("en-IN")}/room gives generous breathing room for well-rated stays, curated meals, and a healthy reserve (excluding intercity flights).`,
          suggestedMinBudgetInr,
        }
      : ratio >= 0.8
        ? {
            level: "balanced",
            headline: `Well-balanced budget with smart OTA picks`,
            advice: `Choose breakfast-included lowest-partner deals and book mid-week where possible to keep ${destination} smoothly inside your target (excluding flights).`,
            suggestedMinBudgetInr,
          }
        : {
            level: "tight",
            headline: `Lean budget for ${style.label}`,
            advice: `Consider raising the budget toward ₹${suggestedMinBudgetInr.toLocaleString("en-IN")}, trimming a day, or switching to Budget / Backpacker to unlock more matching ${destination} stays.`,
            suggestedMinBudgetInr,
          };

  const cityKey = (meta?.slug || cleanDestRaw.toLowerCase()).trim();
  const cityPack = CITY_ITINERARIES[cityKey];
  const dailyNonStay = Math.round((transport + food + activities) / days);
  const morningShare = Math.round(dailyNonStay * 0.28);
  const afternoonShare = Math.round(dailyNonStay * 0.34);
  const eveningShare = Math.max(0, dailyNonStay - morningShare - afternoonShare);

  const itinerary: PlannerDay[] = Array.from({ length: days }, (_, idx) => {
    const dayNum = idx + 1;
    const template =
      cityPack && idx < cityPack.days.length
        ? cityPack.days[idx]
        : buildGenericDay(destination, dayNum, days);
    const stayEstimateInr = dayNum <= nights ? nightlyStayBudgetInr : 0;

    return {
      day: dayNum,
      theme: template.theme,
      slots: [
        {
          period: "Morning",
          title: template.morning[0],
          detail: template.morning[1],
          estimatedInr: morningShare,
        },
        {
          period: "Afternoon",
          title: template.afternoon[0],
          detail: template.afternoon[1],
          estimatedInr: afternoonShare,
        },
        {
          period: "Evening",
          title: template.evening[0],
          detail: template.evening[1],
          estimatedInr: eveningShare,
        },
      ],
      stayEstimateInr,
      totalDayEstimateInr: stayEstimateInr + dailyNonStay,
    };
  });

  const localTips = cityPack?.tips ?? [
    `Book ${destination} stays with free cancellation first, then re-check JetYatri partner rates 7 days before travel.`,
    "Keep your 8–10% buffer untouched for local taxes, monument camera fees, and spontaneous dining.",
    "This breakdown covers on-ground expenses; add intercity flights, trains, or a JetYatri Privé transfer separately.",
  ];

  return {
    destination,
    isInternational,
    totalBudgetInr,
    days,
    nights,
    guests,
    roomsNeeded,
    style,
    categories,
    nightlyStayBudgetInr,
    nightlyPerRoomBudgetInr,
    perPersonTotalInr: Math.round(totalBudgetInr / guests),
    perPersonPerDayInr: Math.round(totalBudgetInr / (guests * days)),
    feasibility,
    itinerary,
    localTips,
  };
}
