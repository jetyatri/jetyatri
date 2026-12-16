import "dotenv/config";
import {
  PrismaClient,
  PropertyType,
  CharterCategory,
  EnquiryStatus,
} from "@prisma/client";

const prisma = new PrismaClient();

const IMG = {
  udaipurHero: "/images/hero-udaipur.jpg",
  goa: "/images/hotel-goa.jpg",
  jaipur: "/images/hotel-jaipur.jpg",
  manali: "/images/hotel-manali.jpg",
  kerala: "/images/hotel-kerala.jpg",
  dubai: "/images/hotel-dubai.jpg",
  bali: "/images/hotel-bali.jpg",
  suiteBeige:
    "https://images.pexels.com/photos/14547138/pexels-photo-14547138.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  suiteModern:
    "https://images.pexels.com/photos/8134775/pexels-photo-8134775.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  suiteWood:
    "https://images.pexels.com/photos/14025022/pexels-photo-14025022.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  suiteCozy:
    "https://images.pexels.com/photos/40411927/pexels-photo-40411927.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  suiteRustic:
    "https://images.pexels.com/photos/39836703/pexels-photo-39836703.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  suitePlush:
    "https://images.pexels.com/photos/6466236/pexels-photo-6466236.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  suiteNatural:
    "https://images.pexels.com/photos/39836716/pexels-photo-39836716.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  poolMountain:
    "https://images.pexels.com/photos/36774486/pexels-photo-36774486.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  poolThatch:
    "https://images.pexels.com/photos/261251/pexels-photo-261251.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  poolDubaiNight:
    "https://images.pexels.com/photos/7974837/pexels-photo-7974837.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  poolGreen:
    "https://images.pexels.com/photos/12387874/pexels-photo-12387874.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  poolDubaiDay:
    "https://images.pexels.com/photos/8484851/pexels-photo-8484851.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  rishikeshSunset:
    "https://images.pexels.com/photos/38044214/pexels-photo-38044214.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  rishikeshBridge:
    "https://images.pexels.com/photos/36123985/pexels-photo-36123985.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  rishikeshYoga:
    "https://images.pexels.com/photos/20035465/pexels-photo-20035465.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  mumbaiFacade:
    "https://images.pexels.com/photos/36874543/pexels-photo-36874543.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  mumbaiTwilight:
    "https://images.pexels.com/photos/31016952/pexels-photo-31016952.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  diningDubai:
    "https://images.pexels.com/photos/28369596/pexels-photo-28369596.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  diningRooftop:
    "https://images.pexels.com/photos/2287523/pexels-photo-2287523.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  diningWarm:
    "https://images.pexels.com/photos/37686900/pexels-photo-37686900.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  diningFloral:
    "https://images.pexels.com/photos/39965656/pexels-photo-39965656.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
};

interface SeedPartner {
  partnerName: string;
  roomName: string;
  priceInr: number;
  taxesIncluded: boolean;
  freeCancellation: boolean;
  breakfastIncluded: boolean;
  deepLinkUrl: string;
}

interface SeedHotel {
  slug: string;
  name: string;
  city: string;
  stateOrRegion: string;
  country: string;
  starRating: number;
  guestRating: number;
  reviewCount: number;
  propertyType: PropertyType;
  shortDescription: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  amenities: string[];
  highlights: string[];
  roomOptions: Array<{
    name: string;
    occupancy: string;
    bedInfo: string;
    mealPlan: string;
    sizeSqFt: number;
    basePriceInr: number;
    perks: string[];
  }>;
  images: string[];
  featured: boolean;
  partners: SeedPartner[];
}

function partnerUrls(hotelName: string, city: string) {
  const q = encodeURIComponent(`${hotelName} ${city}`);
  return {
    agoda: `https://www.agoda.com/search?textToSearch=${q}&currency=INR`,
    booking: `https://www.booking.com/searchresults.html?ss=${q}&selected_currency=INR`,
    trip: `https://www.trip.com/hotels/list?keyword=${q}&curr=INR`,
    mmt: `https://www.makemytrip.com/hotels/hotel-listing/?searchText=${q}`,
  };
}

const HOTELS: SeedHotel[] = [
  {
    slug: "pichola-sandstone-palace-udaipur",
    name: "Pichola Sandstone Palace",
    city: "Udaipur",
    stateOrRegion: "Rajasthan",
    country: "India",
    starRating: 5,
    guestRating: 9.5,
    reviewCount: 642,
    propertyType: PropertyType.HERITAGE,
    shortDescription:
      "Lakeside Mewari sandstone palace with carved jharokhas, private boat jetty, and glowing lantern courtyards.",
    description:
      "Poised quietly along the western banks of Lake Pichola, Pichola Sandstone Palace blends 19th-century Rajputana craftsmanship with serene modern hospitality. Hand-dressed sandstone arches open onto reflecting lotus pools, terraced bougainvillea gardens, and uninterrupted vistas of the City Palace and Aravalli hills. Guests arrive by wooden launch, dine on heirloom Mewari tasting menus beneath brass lanterns, and unwind at the rose-and-vetiver Ayurvedic spa.",
    address: "Haridas Ji Ki Magri, Pichola West Bank, Udaipur, Rajasthan 313001",
    latitude: 24.5764,
    longitude: 73.6742,
    amenities: [
      "Swimming Pool",
      "Lake View",
      "Spa & Wellness",
      "Free Breakfast",
      "Restaurant",
      "Free Wi-Fi",
      "Airport Transfer",
      "Butler Service",
      "Fitness Centre",
      "Parking",
    ],
    highlights: [
      "Private sunset boat arrival across Lake Pichola",
      "Unobstructed City Palace & Jag Mandir views",
      "24-hour dedicated palace butler & folk music evenings",
      "Heated marble-lined courtyard pool & Ayurvedic spa",
    ],
    roomOptions: [
      {
        name: "Premier Lake-View Room",
        occupancy: "2 Adults, 1 Child",
        bedInfo: "1 King Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 560,
        basePriceInr: 24500,
        perks: ["Jharokha window daybed", "Complimentary boat transfer", "Evening high tea"],
      },
      {
        name: "Courtyard Plunge Suite",
        occupancy: "2 Adults, 1 Child",
        bedInfo: "1 Four-Poster King",
        mealPlan: "Breakfast & Dinner",
        sizeSqFt: 840,
        basePriceInr: 34800,
        perks: ["Semi-private heated plunge pool", "Dedicated butler", "60-min spa credit"],
      },
      {
        name: "Maharana Royal Terrace Suite",
        occupancy: "3 Adults",
        bedInfo: "1 King + Lounge Divan",
        mealPlan: "All Meals Optional · Breakfast Incl.",
        sizeSqFt: 1280,
        basePriceInr: 52000,
        perks: ["Private dining terrace", "Chauffeur airport pickup", "Sunset lake cruise"],
      },
    ],
    images: [IMG.udaipurHero, IMG.suitePlush, IMG.diningRooftop, IMG.poolMountain, IMG.suiteBeige],
    featured: true,
    partners: (() => {
      const u = partnerUrls("Pichola Sandstone Palace", "Udaipur");
      return [
        { partnerName: "Agoda", roomName: "Premier Lake-View Room", priceInr: 24500, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.agoda },
        { partnerName: "MakeMyTrip Partner", roomName: "Premier Lake-View Room", priceInr: 25400, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.mmt },
        { partnerName: "Booking.com", roomName: "Premier Lake-View Room", priceInr: 26900, taxesIncluded: true, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
        { partnerName: "Trip.com", roomName: "Premier Lake-View Room", priceInr: 27800, taxesIncluded: false, freeCancellation: false, breakfastIncluded: true, deepLinkUrl: u.trip },
      ];
    })(),
  },
  {
    slug: "casa-laterita-villas-goa",
    name: "Casa Laterita Boutique Villas",
    city: "Goa",
    stateOrRegion: "Goa",
    country: "India",
    starRating: 5,
    guestRating: 9.3,
    reviewCount: 418,
    propertyType: PropertyType.VILLA,
    shortDescription:
      "Intimate laterite-stone and lime-plaster pool villas tucked inside Assagao’s leafy banyan lanes.",
    description:
      "Crafted from reclaimed Goan teak, hand-cut red laterite, and cool breathable lime plaster, Casa Laterita brings slow architectural luxury to North Goa’s most sought-after village. Each of the twelve villas wraps around a frangipani-shaded courtyard and emerald lap pool, minutes from Assagao’s acclaimed artisanal bakeries, design ateliers, and a 12-minute drive from Anjuna and Vagator beaches.",
    address: "Bairo Alto Lane, Assagao, Bardez, North Goa 403507",
    latitude: 15.5986,
    longitude: 73.7819,
    amenities: [
      "Private Pool",
      "Swimming Pool",
      "Free Wi-Fi",
      "Free Breakfast",
      "Restaurant",
      "Spa & Wellness",
      "Airport Transfer",
      "Pet Friendly",
      "Parking",
    ],
    highlights: [
      "Private frangipani courtyard & emerald plunge pool",
      "Walkable to Assagao’s finest cafés & concept stores",
      "25 minutes from Manohar International Airport (Mopa)",
      "In-villa floating or veranda breakfast cooked to order",
    ],
    roomOptions: [
      {
        name: "1-BHK Laterite Pool Villa",
        occupancy: "2 Adults",
        bedInfo: "1 Teakwood King Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 920,
        basePriceInr: 11800,
        perks: ["Private plunge pool", "Outdoor rain shower", "Artisanal coffee bar"],
      },
      {
        name: "2-BHK Banyan Garden Villa",
        occupancy: "4 Adults",
        bedInfo: "2 King Beds",
        mealPlan: "Breakfast Included",
        sizeSqFt: 1650,
        basePriceInr: 21500,
        perks: ["Full living veranda", "Private chef on request", "Complimentary bicycles"],
      },
    ],
    images: [IMG.goa, IMG.suiteRustic, IMG.poolThatch, IMG.diningFloral, IMG.suiteNatural],
    featured: true,
    partners: (() => {
      const u = partnerUrls("Casa Laterita Boutique Villas", "Goa");
      return [
        { partnerName: "Booking.com", roomName: "1-BHK Laterite Pool Villa", priceInr: 11800, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
        { partnerName: "Agoda", roomName: "1-BHK Laterite Pool Villa", priceInr: 12350, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.agoda },
        { partnerName: "Trip.com", roomName: "1-BHK Laterite Pool Villa", priceInr: 12900, taxesIncluded: true, freeCancellation: false, breakfastIncluded: true, deepLinkUrl: u.trip },
        { partnerName: "MakeMyTrip Partner", roomName: "1-BHK Laterite Pool Villa", priceInr: 13650, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.mmt },
      ];
    })(),
  },
  {
    slug: "gulab-bagh-heritage-haveli-jaipur",
    name: "Gulab Bagh Heritage Haveli",
    city: "Jaipur",
    stateOrRegion: "Rajasthan",
    country: "India",
    starRating: 5,
    guestRating: 9.2,
    reviewCount: 529,
    propertyType: PropertyType.HERITAGE,
    shortDescription:
      "Restored terracotta-pink sandstone haveli with scalloped arches, marigold reflecting pool, and rooftop dining.",
    description:
      "Set behind quiet mango-lined walls in Civil Lines, Gulab Bagh Heritage Haveli restores a 1920s nobleman’s residence into an 18-suite sanctuary. Expect hand-block-printed Sanganeri linens, terrazzo colonnades, a serene central plunge pool dusted with marigold petals, and an intimate rooftop kitchen plating slow-cooked Rajasthani classics and crisp botanical cocktails.",
    address: "14 Jacob Road, Civil Lines, Jaipur, Rajasthan 302006",
    latitude: 26.9062,
    longitude: 75.7834,
    amenities: [
      "Swimming Pool",
      "Free Wi-Fi",
      "Free Breakfast",
      "Restaurant",
      "Spa & Wellness",
      "Airport Transfer",
      "Parking",
      "Butler Service",
    ],
    highlights: [
      "18 individually styled frescoed heritage suites",
      "15 minutes from Hawa Mahal & City Palace",
      "Curated private block-printing & bazaar walks",
      "Quiet leafy enclave away from walled-city traffic",
    ],
    roomOptions: [
      {
        name: "Jharokha Heritage Chamber",
        occupancy: "2 Adults",
        bedInfo: "1 King Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 480,
        basePriceInr: 12450,
        perks: ["Courtyard arch balcony", "Evening masala chai & snacks", "Hand-block robes"],
      },
      {
        name: "Gulab Terrace Suite",
        occupancy: "2 Adults, 1 Child",
        bedInfo: "1 Canopy King Bed",
        mealPlan: "Breakfast & High Tea",
        sizeSqFt: 760,
        basePriceInr: 18200,
        perks: ["Freestanding brass-trim tub", "Private sunlit terrace", "Late check-out"],
      },
    ],
    images: [IMG.jaipur, IMG.suiteBeige, IMG.diningWarm, IMG.suitePlush],
    featured: true,
    partners: (() => {
      const u = partnerUrls("Gulab Bagh Heritage Haveli", "Jaipur");
      return [
        { partnerName: "MakeMyTrip Partner", roomName: "Jharokha Heritage Chamber", priceInr: 12450, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.mmt },
        { partnerName: "Agoda", roomName: "Jharokha Heritage Chamber", priceInr: 12990, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.agoda },
        { partnerName: "Booking.com", roomName: "Jharokha Heritage Chamber", priceInr: 13800, taxesIncluded: true, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
        { partnerName: "Trip.com", roomName: "Jharokha Heritage Chamber", priceInr: 14400, taxesIncluded: false, freeCancellation: false, breakfastIncluded: false, deepLinkUrl: u.trip },
      ];
    })(),
  },
  {
    slug: "deodar-crest-cedar-chalets-manali",
    name: "Deodar Crest Cedar Chalets",
    city: "Manali",
    stateOrRegion: "Himachal Pradesh",
    country: "India",
    starRating: 4,
    guestRating: 9.0,
    reviewCount: 384,
    propertyType: PropertyType.BOUTIQUE_HOTEL,
    shortDescription:
      "Warm cedar-and-stone alpine chalets with floor-to-ceiling glass, heated floors, and Pir Panjal snow views.",
    description:
      "Perched above the gentle murmur of Manalsu stream near Old Manali, Deodar Crest reimagines traditional Kath-Kuni timber architecture for modern mountain travellers. Wake to golden sunrise spilling across snow-dusted peaks, linger beside the outdoor stone firepit with saffron kahwa, and enjoy wood-fired sourdough and Himachali comfort food after a day through Atal Tunnel.",
    address: "Manu Temple Ridge Road, Old Manali, Himachal Pradesh 175131",
    latitude: 32.2568,
    longitude: 77.1765,
    amenities: [
      "Mountain View",
      "Free Wi-Fi",
      "Free Breakfast",
      "Restaurant",
      "Bonfire",
      "Spa & Wellness",
      "Parking",
      "Pet Friendly",
    ],
    highlights: [
      "Panoramic glass-front balconies facing deodar forest",
      "In-room radiant heating & electric blankets included",
      "Nightly complimentary bonfire & acoustic evenings",
      "Guided Jogini Falls & Sissu day-trip desk",
    ],
    roomOptions: [
      {
        name: "Cedar Valley-View Room",
        occupancy: "2 Adults",
        bedInfo: "1 King Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 420,
        basePriceInr: 6200,
        perks: ["Private pine-facing balcony", "Room heater included", "Welcome kahwa"],
      },
      {
        name: "Duplex Attic Mountain Chalet",
        occupancy: "4 Adults",
        bedInfo: "2 Queen Beds",
        mealPlan: "Breakfast & Dinner",
        sizeSqFt: 780,
        basePriceInr: 10900,
        perks: ["Skylight stargazing loft", "Cast-iron fireplace", "2-way Mall Rd drop"],
      },
    ],
    images: [IMG.manali, IMG.suiteWood, IMG.suiteCozy, IMG.diningWarm],
    featured: true,
    partners: (() => {
      const u = partnerUrls("Deodar Crest Cedar Chalets", "Manali");
      return [
        { partnerName: "Agoda", roomName: "Cedar Valley-View Room", priceInr: 6200, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.agoda },
        { partnerName: "Trip.com", roomName: "Cedar Valley-View Room", priceInr: 6550, taxesIncluded: false, freeCancellation: false, breakfastIncluded: true, deepLinkUrl: u.trip },
        { partnerName: "MakeMyTrip Partner", roomName: "Cedar Valley-View Room", priceInr: 6890, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.mmt },
        { partnerName: "Booking.com", roomName: "Cedar Valley-View Room", priceInr: 7250, taxesIncluded: true, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
      ];
    })(),
  },
  {
    slug: "nilgiri-mist-tea-bungalow-munnar",
    name: "Nilgiri Mist Tea Bungalow",
    city: "Munnar",
    stateOrRegion: "Kerala",
    country: "India",
    starRating: 5,
    guestRating: 9.4,
    reviewCount: 312,
    propertyType: PropertyType.BOUTIQUE_HOTEL,
    shortDescription:
      "Planter-era teakwood bungalow set inside a 60-acre organic tea estate with a heated valley infinity pool.",
    description:
      "Cradled in the cloud-kissed folds of Chithirapuram just outside Munnar town, Nilgiri Mist Tea Bungalow pairs terracotta-tiled Kerala roofs and carved rosewood verandas with an infinity plunge pool floating above emerald tea terraces. Mornings begin with guided plucking walks and single-estate tastings; afternoons unwind with authentic Kerala Ayurveda and banana-leaf sadya lunches.",
    address: "Pothamedu–Chithirapuram Estate Road, Munnar, Idukki, Kerala 685565",
    latitude: 10.0489,
    longitude: 77.0462,
    amenities: [
      "Swimming Pool",
      "Mountain View",
      "Spa & Wellness",
      "Free Breakfast",
      "Restaurant",
      "Free Wi-Fi",
      "Yoga Deck",
      "Parking",
    ],
    highlights: [
      "60-acre private working tea & cardamom plantation",
      "Heated infinity pool overlooking misty Western Ghats",
      "Complimentary sunrise tea-tasting & birding walk",
      "Authentic physician-led Kerala Ayurveda pavilion",
    ],
    roomOptions: [
      {
        name: "Planter’s Veranda Suite",
        occupancy: "2 Adults, 1 Child",
        bedInfo: "1 Rosewood King Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 540,
        basePriceInr: 8900,
        perks: ["Deep teakwood veranda", "Estate tea flight", "Guided morning walk"],
      },
      {
        name: "Mist-Edge Pool Cottage",
        occupancy: "2 Adults",
        bedInfo: "1 King Bed",
        mealPlan: "Breakfast & Dinner",
        sizeSqFt: 810,
        basePriceInr: 14600,
        perks: ["Private heated plunge deck", "Evening spice-tea service", "Fireplace"],
      },
    ],
    images: [IMG.kerala, IMG.suiteNatural, IMG.poolMountain, IMG.diningFloral],
    featured: true,
    partners: (() => {
      const u = partnerUrls("Nilgiri Mist Tea Bungalow", "Munnar");
      return [
        { partnerName: "Trip.com", roomName: "Planter’s Veranda Suite", priceInr: 8900, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.trip },
        { partnerName: "Agoda", roomName: "Planter’s Veranda Suite", priceInr: 9250, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.agoda },
        { partnerName: "Booking.com", roomName: "Planter’s Veranda Suite", priceInr: 9600, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
        { partnerName: "MakeMyTrip Partner", roomName: "Planter’s Veranda Suite", priceInr: 10150, taxesIncluded: true, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.mmt },
      ];
    })(),
  },
  {
    slug: "sayan-canopy-pool-villas-bali",
    name: "Sayan Canopy Pool Villas",
    city: "Bali",
    stateOrRegion: "Bali",
    country: "Indonesia",
    starRating: 5,
    guestRating: 9.4,
    reviewCount: 495,
    propertyType: PropertyType.VILLA,
    shortDescription:
      "Teakwood and river-stone infinity-pool villas suspended above Ubud’s lush Ayung jungle canopy.",
    description:
      "A serene 15-minute ride west of central Ubud, Sayan Canopy Pool Villas invites Indian honeymooners and slow travellers into sunlit open-air pavilions framed by swaying palms and terraced ravines. Every villa enjoys a private heated infinity pool, sunken limestone soaking tub, daily morning yoga shala sessions, and vegetarian-friendly Balinese and pan-Asian dining.",
    address: "Jalan Raya Sayan No. 88, Ubud, Gianyar, Bali 80571",
    latitude: -8.5021,
    longitude: 115.2423,
    amenities: [
      "Private Pool",
      "Swimming Pool",
      "Spa & Wellness",
      "Free Breakfast",
      "Restaurant",
      "Free Wi-Fi",
      "Yoga Deck",
      "Airport Transfer",
      "Butler Service",
    ],
    highlights: [
      "Cantilevered private infinity pool over jungle ravine",
      "Indian vegetarian & Jain-friendly breakfast options",
      "Complimentary daily shuttle to Ubud Palace & market",
      "Riverside bamboo spa with Balinese flower-bath rituals",
    ],
    roomOptions: [
      {
        name: "Jungle Edge 1-BR Pool Villa",
        occupancy: "2 Adults",
        bedInfo: "1 Canopy King Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 1150,
        basePriceInr: 14200,
        perks: ["Private infinity pool", "Daily afternoon tea", "Morning yoga"],
      },
      {
        name: "Royal Sayan 2-BR Pavilion",
        occupancy: "4 Adults",
        bedInfo: "2 King Beds",
        mealPlan: "Floating Breakfast Included",
        sizeSqFt: 2100,
        basePriceInr: 25900,
        perks: ["One-way DPS airport transfer", "Private butler", "2x 60-min massages"],
      },
    ],
    images: [IMG.bali, IMG.suiteRustic, IMG.poolGreen, IMG.diningFloral],
    featured: true,
    partners: (() => {
      const u = partnerUrls("Sayan Canopy Pool Villas", "Ubud Bali");
      return [
        { partnerName: "Agoda", roomName: "Jungle Edge 1-BR Pool Villa", priceInr: 14200, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.agoda },
        { partnerName: "Trip.com", roomName: "Jungle Edge 1-BR Pool Villa", priceInr: 14750, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.trip },
        { partnerName: "Booking.com", roomName: "Jungle Edge 1-BR Pool Villa", priceInr: 15600, taxesIncluded: true, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
        { partnerName: "MakeMyTrip Partner", roomName: "Jungle Edge 1-BR Pool Villa", priceInr: 16100, taxesIncluded: false, freeCancellation: false, breakfastIncluded: true, deepLinkUrl: u.mmt },
      ];
    })(),
  },
  {
    slug: "marigold-palms-beach-resort-goa",
    name: "Marigold Palms Beach Resort",
    city: "Goa",
    stateOrRegion: "Goa",
    country: "India",
    starRating: 4,
    guestRating: 8.6,
    reviewCount: 610,
    propertyType: PropertyType.RESORT,
    shortDescription:
      "Breezy coconut-grove cottages just 200 metres from South Goa’s calm crescent sands at Palolem.",
    description:
      "Designed for relaxed couples, families, and value-savvy beach lovers, Marigold Palms sits tucked beneath towering palms a two-minute stroll from Palolem’s gentle, swimmable bay. Bright cane-and-cotton cottages open onto a leafy lagoon pool, an all-day coastal café serving fresh catch and hearty breakfasts, and easy kayak rentals to Butterfly Cove.",
    address: "Ourem Road, Palolem, Canacona, South Goa 403702",
    latitude: 15.0099,
    longitude: 74.0232,
    amenities: [
      "Beach Access",
      "Swimming Pool",
      "Free Wi-Fi",
      "Free Breakfast",
      "Restaurant",
      "Parking",
      "Yoga Deck",
    ],
    highlights: [
      "2-minute shaded walk to Palolem Beach",
      "Lagoon pool with kid-friendly shallow ledge",
      "Great-value INR rates with flexible cancellation",
      "Scooter, kayak & dolphin-boat desk on site",
    ],
    roomOptions: [
      {
        name: "Palm Grove Deluxe Cottage",
        occupancy: "2 Adults, 1 Child",
        bedInfo: "1 Queen Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 360,
        basePriceInr: 4650,
        perks: ["Private hammock porch", "High-speed Wi-Fi", "Beach towels"],
      },
      {
        name: "Poolside Family Suite",
        occupancy: "3 Adults, 1 Child",
        bedInfo: "1 King + 1 Daybed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 520,
        basePriceInr: 6900,
        perks: ["Direct pool access", "Mini-fridge", "Late check-out (subject to avail.)"],
      },
    ],
    images: [IMG.poolThatch, IMG.goa, IMG.suiteNatural, IMG.diningDubai],
    featured: false,
    partners: (() => {
      const u = partnerUrls("Marigold Palms Beach Resort", "South Goa");
      return [
        { partnerName: "MakeMyTrip Partner", roomName: "Palm Grove Deluxe Cottage", priceInr: 4650, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.mmt },
        { partnerName: "Agoda", roomName: "Palm Grove Deluxe Cottage", priceInr: 4890, taxesIncluded: false, freeCancellation: true, breakfastIncluded: false, deepLinkUrl: u.agoda },
        { partnerName: "Booking.com", roomName: "Palm Grove Deluxe Cottage", priceInr: 5200, taxesIncluded: true, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
        { partnerName: "Trip.com", roomName: "Palm Grove Deluxe Cottage", priceInr: 5450, taxesIncluded: false, freeCancellation: false, breakfastIncluded: true, deepLinkUrl: u.trip },
      ];
    })(),
  },
  {
    slug: "orchard-mist-homestay-manali",
    name: "Orchard Mist Homestay",
    city: "Manali",
    stateOrRegion: "Himachal Pradesh",
    country: "India",
    starRating: 3,
    guestRating: 8.9,
    reviewCount: 227,
    propertyType: PropertyType.HOMESTAY,
    shortDescription:
      "Family-hosted stone-and-pine homestay nestled in a quiet Naggar apple orchard with home-cooked Himachali meals.",
    description:
      "Hosted by a third-generation Kullu orchardist family overlooking the wide Beas valley, Orchard Mist offers six sunlit timber rooms, reliable fibre Wi-Fi for remote workers, and soul-warming meals plucked straight from the kitchen garden. A peaceful, wallet-friendly alternative to busy downtown Manali, just 10 minutes on foot from historic Naggar Castle.",
    address: "Near Roerich Art Gallery Road, Naggar, Manali, Himachal Pradesh 175130",
    latitude: 32.1149,
    longitude: 77.1656,
    amenities: [
      "Mountain View",
      "Free Wi-Fi",
      "Free Breakfast",
      "Bonfire",
      "Parking",
      "Pet Friendly",
    ],
    highlights: [
      "Working apple, plum & walnut orchard grounds",
      "Home-cooked siddu, rajma & fresh orchard jam",
      "100 Mbps backup Wi-Fi ideal for workations",
      "10-minute walk to Naggar Castle & Roerich Gallery",
    ],
    roomOptions: [
      {
        name: "Orchard Balcony Double",
        occupancy: "2 Adults",
        bedInfo: "1 Queen Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 300,
        basePriceInr: 2850,
        perks: ["Valley-facing balcony", "Home-cooked breakfast", "Electric kettle & heater"],
      },
      {
        name: "Family Pine Loft",
        occupancy: "3 Adults",
        bedInfo: "1 King + 1 Single",
        mealPlan: "Breakfast & Dinner",
        sizeSqFt: 450,
        basePriceInr: 4400,
        perks: ["Work desk", "Evening bonfire", "Orchard walk"],
      },
    ],
    images: [IMG.suiteWood, IMG.manali, IMG.suiteCozy],
    featured: false,
    partners: (() => {
      const u = partnerUrls("Orchard Mist Homestay", "Naggar Manali");
      return [
        { partnerName: "Booking.com", roomName: "Orchard Balcony Double", priceInr: 2850, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
        { partnerName: "Agoda", roomName: "Orchard Balcony Double", priceInr: 3050, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.agoda },
        { partnerName: "MakeMyTrip Partner", roomName: "Orchard Balcony Double", priceInr: 3190, taxesIncluded: true, freeCancellation: false, breakfastIncluded: true, deepLinkUrl: u.mmt },
        { partnerName: "Trip.com", roomName: "Orchard Balcony Double", priceInr: 3400, taxesIncluded: false, freeCancellation: true, breakfastIncluded: false, deepLinkUrl: u.trip },
      ];
    })(),
  },
  {
    slug: "kumbha-courtyard-inn-jaipur",
    name: "Kumbha Courtyard Inn",
    city: "Jaipur",
    stateOrRegion: "Rajasthan",
    country: "India",
    starRating: 4,
    guestRating: 8.7,
    reviewCount: 446,
    propertyType: PropertyType.BOUTIQUE_HOTEL,
    shortDescription:
      "Stylish mid-range Bani Park boutique stay with lime-washed arches, rooftop plunge pool, and crisp breakfast.",
    description:
      "Kumbha Courtyard Inn delivers Jaipur’s signature warm craft aesthetic without palace-tier pricing. Located in tranquil Bani Park just 10 minutes from Jaipur Junction and the Pink City gates, its 28 breezy rooms feature brass lighting, indigo textiles, and thoughtful soundproofing, topped by a sunlit terrace café serving fresh parathas and cold brew.",
    address: "D-42 Kanti Chandra Road, Bani Park, Jaipur, Rajasthan 302016",
    latitude: 26.9265,
    longitude: 75.7921,
    amenities: [
      "Swimming Pool",
      "Free Wi-Fi",
      "Free Breakfast",
      "Restaurant",
      "Parking",
      "Airport Transfer",
    ],
    highlights: [
      "Rooftop dip pool & sunset chai terrace",
      "10 minutes to Pink City & Jaipur Junction",
      "Honest mid-range pricing for couples & families",
      "In-house concierge for verified Jaipur day cabs",
    ],
    roomOptions: [
      {
        name: "Indigo Courtyard Room",
        occupancy: "2 Adults",
        bedInfo: "1 King Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 340,
        basePriceInr: 4200,
        perks: ["Quiet courtyard aspect", "Complimentary breakfast", "Fast Wi-Fi"],
      },
      {
        name: "Aravalli Family Room",
        occupancy: "3 Adults, 1 Child",
        bedInfo: "2 Queen Beds",
        mealPlan: "Breakfast Included",
        sizeSqFt: 490,
        basePriceInr: 6100,
        perks: ["Sitting alcove", "Rain shower", "Early check-in priority"],
      },
    ],
    images: [IMG.suiteCozy, IMG.jaipur, IMG.diningRooftop, IMG.suiteBeige],
    featured: false,
    partners: (() => {
      const u = partnerUrls("Kumbha Courtyard Inn", "Jaipur");
      return [
        { partnerName: "Agoda", roomName: "Indigo Courtyard Room", priceInr: 4200, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.agoda },
        { partnerName: "MakeMyTrip Partner", roomName: "Indigo Courtyard Room", priceInr: 4450, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.mmt },
        { partnerName: "Trip.com", roomName: "Indigo Courtyard Room", priceInr: 4680, taxesIncluded: false, freeCancellation: false, breakfastIncluded: true, deepLinkUrl: u.trip },
        { partnerName: "Booking.com", roomName: "Indigo Courtyard Room", priceInr: 4950, taxesIncluded: true, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
      ];
    })(),
  },
  {
    slug: "aravalli-veranda-retreat-udaipur",
    name: "Aravalli Veranda Retreat",
    city: "Udaipur",
    stateOrRegion: "Rajasthan",
    country: "India",
    starRating: 4,
    guestRating: 8.8,
    reviewCount: 298,
    propertyType: PropertyType.RESORT,
    shortDescription:
      "Tranquil hillside resort near Badi Lake with an infinity pool, stone verandas, and open-sky dining.",
    description:
      "Set 20 minutes northwest of Udaipur’s bustling Old City, Aravalli Veranda Retreat trades narrow lanes for sweeping sunlit hills, birdsong, and crisp views near Badi Lake and Bahubali Hills. Ideal for families and unhurried weekenders seeking generous pool space, cycling trails, and warm Rajasthani hospitality at a smart nightly rate.",
    address: "Badi Lake Link Road, Near Morwaniya, Udaipur, Rajasthan 313011",
    latitude: 24.6184,
    longitude: 73.6358,
    amenities: [
      "Swimming Pool",
      "Mountain View",
      "Lake View",
      "Free Wi-Fi",
      "Free Breakfast",
      "Restaurant",
      "Spa & Wellness",
      "Parking",
      "Bonfire",
    ],
    highlights: [
      "5 minutes from Bahubali Hills sunrise trail",
      "Expansive hill-facing infinity swimming pool",
      "Scheduled evening shuttle to Fateh Sagar & Old City",
      "Spacious lawns suited for families & intimate retreats",
    ],
    roomOptions: [
      {
        name: "Hillside Veranda Deluxe",
        occupancy: "2 Adults, 1 Child",
        bedInfo: "1 King Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 460,
        basePriceInr: 7900,
        perks: ["Aravalli sit-out", "Complimentary bicycles", "Evening folk tea"],
      },
      {
        name: "Garden Cottage Suite",
        occupancy: "3 Adults",
        bedInfo: "1 King + Sofa Bed",
        mealPlan: "Breakfast & Dinner",
        sizeSqFt: 680,
        basePriceInr: 11400,
        perks: ["Private lawn patio", "Soaking tub", "15% spa privilege"],
      },
    ],
    images: [IMG.poolMountain, IMG.udaipurHero, IMG.suiteBeige, IMG.diningWarm],
    featured: false,
    partners: (() => {
      const u = partnerUrls("Aravalli Veranda Retreat", "Udaipur");
      return [
        { partnerName: "Trip.com", roomName: "Hillside Veranda Deluxe", priceInr: 7900, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.trip },
        { partnerName: "MakeMyTrip Partner", roomName: "Hillside Veranda Deluxe", priceInr: 8250, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.mmt },
        { partnerName: "Agoda", roomName: "Hillside Veranda Deluxe", priceInr: 8490, taxesIncluded: false, freeCancellation: false, breakfastIncluded: true, deepLinkUrl: u.agoda },
        { partnerName: "Booking.com", roomName: "Hillside Veranda Deluxe", priceInr: 8950, taxesIncluded: true, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
      ];
    })(),
  },
  {
    slug: "ganga-vana-wellness-sanctuary-rishikesh",
    name: "Ganga Vana Wellness Sanctuary",
    city: "Rishikesh",
    stateOrRegion: "Uttarakhand",
    country: "India",
    starRating: 5,
    guestRating: 9.1,
    reviewCount: 356,
    propertyType: PropertyType.RESORT,
    shortDescription:
      "Forested riverside wellness sanctuary above the emerald Ganges with daily yoga, Ayurveda, and sattvic dining.",
    description:
      "Surrounded by sal forest along the quiet Shivpuri bend of the Ganges, Ganga Vana offers restorative stillness just 20 minutes upstream from Tapovan. Guests join sunrise Hatha yoga on a cantilevered timber deck, experience private evening diya aarti, recharge in the heated infinity pool, and book certified white-water rafting right from the resort’s pebble-beach trail.",
    address: "Badrinath Highway, Milestone 14, Shivpuri, Rishikesh, Uttarakhand 249192",
    latitude: 30.1352,
    longitude: 78.3871,
    amenities: [
      "Yoga Deck",
      "Spa & Wellness",
      "Swimming Pool",
      "Mountain View",
      "Free Breakfast",
      "Restaurant",
      "Free Wi-Fi",
      "Airport Transfer",
      "Parking",
    ],
    highlights: [
      "Direct trail to a serene white-sand Ganges cove",
      "Complimentary sunrise yoga, pranayama & sound bath",
      "45 minutes from Dehradun Jolly Grant Airport (DED)",
      "Seasonal organic Garhwali & sattvic gourmet kitchen",
    ],
    roomOptions: [
      {
        name: "Forest Canopy Pavilion",
        occupancy: "2 Adults",
        bedInfo: "1 King Bed",
        mealPlan: "Breakfast & Yoga Included",
        sizeSqFt: 510,
        basePriceInr: 9800,
        perks: ["Daily yoga & meditation", "Herbal tea pantry", "River-valley deck"],
      },
      {
        name: "Ganga Horizon Suite",
        occupancy: "2 Adults, 1 Child",
        bedInfo: "1 King Bed",
        mealPlan: "Breakfast & Dinner",
        sizeSqFt: 760,
        basePriceInr: 15200,
        perks: ["Direct river panorama", "Ayurveda consultation", "Evening aarti transfer"],
      },
    ],
    images: [IMG.rishikeshSunset, IMG.rishikeshYoga, IMG.suiteNatural, IMG.rishikeshBridge],
    featured: false,
    partners: (() => {
      const u = partnerUrls("Ganga Vana Wellness Sanctuary", "Rishikesh");
      return [
        { partnerName: "Booking.com", roomName: "Forest Canopy Pavilion", priceInr: 9800, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
        { partnerName: "Agoda", roomName: "Forest Canopy Pavilion", priceInr: 10250, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.agoda },
        { partnerName: "MakeMyTrip Partner", roomName: "Forest Canopy Pavilion", priceInr: 10600, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.mmt },
        { partnerName: "Trip.com", roomName: "Forest Canopy Pavilion", priceInr: 11200, taxesIncluded: true, freeCancellation: false, breakfastIncluded: true, deepLinkUrl: u.trip },
      ];
    })(),
  },
  {
    slug: "cardamom-trail-homestay-munnar",
    name: "Cardamom Trail Homestay",
    city: "Munnar",
    stateOrRegion: "Kerala",
    country: "India",
    starRating: 3,
    guestRating: 8.8,
    reviewCount: 194,
    propertyType: PropertyType.HOMESTAY,
    shortDescription:
      "Warm spice-garden homestay in Devikulam offering valley balconies, fragrant Kerala breakfasts, and guided walks.",
    description:
      "Tucked beneath shaded silver-oak and wild cardamom vines, Cardamom Trail Homestay is a spotless, warmly run Kerala retreat tailored for budget-conscious couples, solo travellers, and nature-loving families. Enjoy steaming puttu-kadala and appam made each morning, crisp highland evenings, and insider guidance for sunrise drives to Kolukkumalai.",
    address: "Lockhart Gap Road, Devikulam, Munnar, Kerala 685613",
    latitude: 10.0612,
    longitude: 77.1054,
    amenities: [
      "Mountain View",
      "Free Wi-Fi",
      "Free Breakfast",
      "Parking",
      "Bonfire",
    ],
    highlights: [
      "Authentic home-cooked Kerala breakfast included",
      "Quiet spice-garden veranda with misty valley views",
      "Easy access to Lockhart Gap & Kolukkumalai jeeps",
      "Warm, bilingual local hosts with 24/7 trip help",
    ],
    roomOptions: [
      {
        name: "Spice-View Deluxe Room",
        occupancy: "2 Adults",
        bedInfo: "1 Queen Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 310,
        basePriceInr: 3150,
        perks: ["Private balcony", "Estate spice tea", "Free parking"],
      },
    ],
    images: [IMG.suiteRustic, IMG.kerala, IMG.suiteWood],
    featured: false,
    partners: (() => {
      const u = partnerUrls("Cardamom Trail Homestay", "Munnar");
      return [
        { partnerName: "Agoda", roomName: "Spice-View Deluxe Room", priceInr: 3150, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.agoda },
        { partnerName: "Booking.com", roomName: "Spice-View Deluxe Room", priceInr: 3350, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
        { partnerName: "MakeMyTrip Partner", roomName: "Spice-View Deluxe Room", priceInr: 3490, taxesIncluded: true, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.mmt },
        { partnerName: "Trip.com", roomName: "Spice-View Deluxe Room", priceInr: 3650, taxesIncluded: false, freeCancellation: false, breakfastIncluded: false, deepLinkUrl: u.trip },
      ];
    })(),
  },
  {
    slug: "the-colaba-harbour-house-mumbai",
    name: "The Colaba Harbour House",
    city: "Mumbai",
    stateOrRegion: "Maharashtra",
    country: "India",
    starRating: 5,
    guestRating: 9.2,
    reviewCount: 714,
    propertyType: PropertyType.HERITAGE,
    shortDescription:
      "Grand South Mumbai heritage landmark overlooking the Arabian Sea harbour, steps from Kala Ghoda’s art precinct.",
    description:
      "A refined tribute to Bombay’s golden maritime era, The Colaba Harbour House marries vaulted Indo-Saracenic stonework, Burma-teak staircases, and curated Indian modernist art with crisp executive service. Stroll to the Gateway of India, independent galleries, and iconic Colaba dining rooms—or watch sailboats drift across the harbour from the palm-lined pool terrace.",
    address: "Apollo Bandar Promenade, Colaba, Mumbai, Maharashtra 400001",
    latitude: 18.9217,
    longitude: 72.8332,
    amenities: [
      "Swimming Pool",
      "Spa & Wellness",
      "Fitness Centre",
      "Free Wi-Fi",
      "Free Breakfast",
      "Restaurant",
      "Airport Transfer",
      "Butler Service",
      "Parking",
    ],
    highlights: [
      "Prime Apollo Bandar waterfront address in Colaba",
      "3 acclaimed dining venues including harbour lounge",
      "Seamless chauffeur transfers via Mumbai Coastal Road",
      "24-hour concierge & executive meeting salons",
    ],
    roomOptions: [
      {
        name: "Heritage Wing King Room",
        occupancy: "2 Adults",
        bedInfo: "1 King Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 470,
        basePriceInr: 16900,
        perks: ["High timber ceilings", "Marble bath", "24-hr gym & pool"],
      },
      {
        name: "Arabian Sea Harbour Suite",
        occupancy: "2 Adults, 1 Child",
        bedInfo: "1 King Bed",
        mealPlan: "Breakfast & Club Access",
        sizeSqFt: 820,
        basePriceInr: 29500,
        perks: ["Panoramic sea view", "Evening cocktail hour", "Butler service"],
      },
    ],
    images: [IMG.mumbaiFacade, IMG.mumbaiTwilight, IMG.suiteModern, IMG.diningWarm],
    featured: false,
    partners: (() => {
      const u = partnerUrls("The Colaba Harbour House", "Mumbai");
      return [
        { partnerName: "MakeMyTrip Partner", roomName: "Heritage Wing King Room", priceInr: 16900, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.mmt },
        { partnerName: "Agoda", roomName: "Heritage Wing King Room", priceInr: 17450, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.agoda },
        { partnerName: "Booking.com", roomName: "Heritage Wing King Room", priceInr: 18200, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
        { partnerName: "Trip.com", roomName: "Heritage Wing King Room", priceInr: 19100, taxesIncluded: true, freeCancellation: false, breakfastIncluded: true, deepLinkUrl: u.trip },
      ];
    })(),
  },
  {
    slug: "lavelle-canopy-suites-bengaluru",
    name: "Lavelle Canopy Suites",
    city: "Bengaluru",
    stateOrRegion: "Karnataka",
    country: "India",
    starRating: 5,
    guestRating: 9.0,
    reviewCount: 403,
    propertyType: PropertyType.BOUTIQUE_HOTEL,
    shortDescription:
      "Botanical-inspired luxury boutique hotel off Lavelle Road, framed by rain trees and moments from Cubbon Park.",
    description:
      "Quietly sophisticated in the heart of Bengaluru’s greenest boulevard, Lavelle Canopy Suites blends travertine courtyards, lush vertical gardens, and a specialty Chikmagalur coffee bar. Equally effortless for executive trips and relaxed weekend staycations, with UB City, MAP Museum, and beloved tree-lined restaurants just steps from the lobby.",
    address: "29 Lavelle Road, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka 560001",
    latitude: 12.9719,
    longitude: 77.5996,
    amenities: [
      "Swimming Pool",
      "Fitness Centre",
      "Spa & Wellness",
      "Free Wi-Fi",
      "Free Breakfast",
      "Restaurant",
      "Airport Transfer",
      "Parking",
    ],
    highlights: [
      "5-minute stroll to Cubbon Park & UB City",
      "In-house single-estate Chikmagalur roastery",
      "Temperature-controlled garden lap pool",
      "Ergonomic executive suites with gigabit Wi-Fi",
    ],
    roomOptions: [
      {
        name: "Canopy Studio King",
        occupancy: "2 Adults",
        bedInfo: "1 King Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 450,
        basePriceInr: 10400,
        perks: ["Rain-tree balcony", "Pour-over coffee kit", "Express laundry credit"],
      },
      {
        name: "Lavelle Corner Residence",
        occupancy: "2 Adults, 1 Child",
        bedInfo: "1 King Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 740,
        basePriceInr: 15800,
        perks: ["Separate study lounge", "Kitchenette", "One-way BLR sedan option"],
      },
    ],
    images: [IMG.poolGreen, IMG.suiteModern, IMG.diningFloral, IMG.suiteBeige],
    featured: false,
    partners: (() => {
      const u = partnerUrls("Lavelle Canopy Suites", "Bengaluru");
      return [
        { partnerName: "Agoda", roomName: "Canopy Studio King", priceInr: 10400, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.agoda },
        { partnerName: "Booking.com", roomName: "Canopy Studio King", priceInr: 10950, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
        { partnerName: "MakeMyTrip Partner", roomName: "Canopy Studio King", priceInr: 11200, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.mmt },
        { partnerName: "Trip.com", roomName: "Canopy Studio King", priceInr: 11850, taxesIncluded: true, freeCancellation: false, breakfastIncluded: true, deepLinkUrl: u.trip },
      ];
    })(),
  },
  {
    slug: "al-maha-travertine-cove-dubai",
    name: "Al Maha Travertine Cove",
    city: "Dubai",
    stateOrRegion: "Dubai",
    country: "United Arab Emirates",
    starRating: 5,
    guestRating: 9.3,
    reviewCount: 582,
    propertyType: PropertyType.RESORT,
    shortDescription:
      "Understated travertine beachfront resort on Palm Jumeirah’s West Crescent with calm sunset infinity pools.",
    description:
      "Trading flashy excess for sun-warmed limestone, pale oak, and billowing linen cabanas, Al Maha Travertine Cove offers a tranquil coastal haven on Palm Jumeirah. Enjoy 400 metres of private powder-sand shoreline, skyline-facing infinity pools, a hammam-inspired wellness sanctuary, and coastal Mediterranean and contemporary Indian dining—just 30 minutes from DXB and DWC private-jet terminals.",
    address: "West Crescent Road, Palm Jumeirah, Dubai, United Arab Emirates",
    latitude: 25.1181,
    longitude: 55.1145,
    amenities: [
      "Beach Access",
      "Swimming Pool",
      "Spa & Wellness",
      "Fitness Centre",
      "Free Wi-Fi",
      "Free Breakfast",
      "Restaurant",
      "Airport Transfer",
      "Butler Service",
      "Parking",
    ],
    highlights: [
      "400 m private Arabian Gulf beach & sunset cabanas",
      "Direct views of Dubai Marina & Ain Dubai skyline",
      "Dedicated Indian & vegetarian culinary offerings",
      "Easy 30-min chauffeur link to DXB & Al Maktoum FBO",
    ],
    roomOptions: [
      {
        name: "Gulf-View Travertine Room",
        occupancy: "2 Adults, 1 Child",
        bedInfo: "1 King Bed",
        mealPlan: "Breakfast Included",
        sizeSqFt: 590,
        basePriceInr: 28600,
        perks: ["Sea-facing terrace", "Private beach access", "Complimentary kids’ club"],
      },
      {
        name: "Crescent Pool Terrace Suite",
        occupancy: "3 Adults",
        bedInfo: "1 King + Lounge",
        mealPlan: "Half Board (Breakfast & Dinner)",
        sizeSqFt: 1080,
        basePriceInr: 46500,
        perks: ["Private plunge pool", "VIP airport meet & greet", "Hammam access"],
      },
    ],
    images: [IMG.dubai, IMG.poolDubaiNight, IMG.poolDubaiDay, IMG.diningDubai, IMG.suitePlush],
    featured: false,
    partners: (() => {
      const u = partnerUrls("Al Maha Travertine Cove", "Dubai");
      return [
        { partnerName: "Trip.com", roomName: "Gulf-View Travertine Room", priceInr: 28600, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.trip },
        { partnerName: "Agoda", roomName: "Gulf-View Travertine Room", priceInr: 29400, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.agoda },
        { partnerName: "Booking.com", roomName: "Gulf-View Travertine Room", priceInr: 31200, taxesIncluded: true, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.booking },
        { partnerName: "MakeMyTrip Partner", roomName: "Gulf-View Travertine Room", priceInr: 31950, taxesIncluded: false, freeCancellation: true, breakfastIncluded: true, deepLinkUrl: u.mmt },
      ];
    })(),
  },
];

const GUIDES = [
  {
    slug: "goa-beyond-the-crowds-weekend-escape",
    title: "Goa Beyond the Crowds: A Slow 4-Day Assagao to Palolem Guide",
    city: "Goa",
    country: "India",
    category: "Weekend Escape",
    readTimeMinutes: 7,
    coverImage: IMG.goa,
    excerpt:
      "Trade noisy beach strips for laterite-stone villas, quiet Divar Island ferries, specialty bakeries, and calm South Goa coves—complete with a realistic INR budget.",
    metaTitle: "Goa Weekend Escape Guide: Assagao, Panjim & Palolem | JetYatri",
    metaDescription:
      "Plan a calm, stylish 4-day Goa trip with neighbourhood picks, INR budgets, best time to visit, Mopa vs Dabolim tips, and multi-OTA stay comparisons.",
    contentMarkdown:
      "Goa rewards travellers who slow down. Pairing two nights beneath Assagao’s leafy canopy with serene South Goa mornings reveals an entirely different rhythm—sun-warmed Indo-Portuguese verandas, artisanal sourdough, kokum-bright seafood thalis, and uncrowded golden-hour water.",
    sections: {
      bestTimeToVisit: "November – February (pleasant 22–31°C); June – September for lush monsoon villa deals",
      idealDuration: "3 – 4 Nights",
      dailyBudgetRange: "₹5,500 – ₹18,000 / couple / day",
      gettingThere:
        "Fly into Mopa (GOX) for North Goa (25–35 min to Assagao) or Dabolim (GOI) for South Goa. Konkan Railway stops at Thivim (North) and Madgaon (South).",
      sections: [
        {
          heading: "Choosing Your Base: North vs. South Goa",
          body: "Skip the congested Baga–Calangute corridor if you crave calm. In North Goa, Assagao, Siolim, and Aldona combine lush heritage lanes with Goa’s sharpest dining scene, while Ashwem and Mandrem offer wide, relaxed sand. In South Goa, Palolem and Agonda deliver swimmable crescent bays and serene mornings ideal for couples and families.",
          tips: [
            "Stay in one base for 3-night trips; split North/South only on 4+ nights to avoid transit fatigue.",
            "Book Mopa (GOX) flights if your villa is in Assagao, Morjim, or Anjuna—it trims nearly an hour off arrival.",
          ],
        },
        {
          heading: "Where to Eat & Slow Down",
          body: "Balance splurge courtyard dinners in Assagao with joyful neighbourhood fish-thali taverns where crisp rava-fried kingfish, prawn curry, and chilled sol kadhi cost under ₹450. Spend one morning in Panjim’s Fontainhas admiring ochre façades and picking up warm poee and bebinca before crossing by ferry to Divar Island.",
          tips: [
            "Reserve popular Assagao dinner tables 2–3 days ahead during December and long weekends.",
            "Carry light cash for local island ferries, beach coconuts, and small spice shops.",
          ],
        },
        {
          heading: "Smart INR Budgeting & Getting Around",
          body: "For a 4-day couple’s getaway, ₹38,000–₹55,000 (excluding flights) comfortably covers a boutique resort or villa, scooter or cab transfers, great dining, and a spa afternoon. Monsoon and shoulder months (May, September, early October) cut luxury pool-villa tariffs by up to 40%.",
          tips: [
            "Self-drive hatchbacks average ₹1,400–₹2,200/day; scooters run ₹400–₹600/day with valid licence.",
            "Compare Agoda, Booking.com, Trip.com, and MakeMyTrip—breakfast-included rates often pay for themselves.",
          ],
        },
      ],
      sampleItinerary: [
        { day: 1, title: "Arrive, Assagao Lanes & Ashwem Sunset", summary: "Check into your villa, enjoy a slow café lunch, and catch golden hour along Ashwem’s wide shoreline.", estimatedSpendInr: 12500 },
        { day: 2, title: "Fontainhas, Old Goa & Divar Ferry", summary: "Morning heritage walk in Panjim, quiet ferry ride across the Mandovi, and evening courtyard dinner.", estimatedSpendInr: 11000 },
        { day: 3, title: "Backwater Kayaking & Spa Afternoon", summary: "Sunrise mangrove paddle, long Goan thali lunch, Ayurvedic massage, and sundowners by Chapora.", estimatedSpendInr: 13000 },
        { day: 4, title: "Artisan Shopping & Departure", summary: "Pick up roasted cashews, kokum cordial, and linen wear before heading comfortably to GOX/GOI.", estimatedSpendInr: 6500 },
      ],
      budgetTips: [
        "Avoid 22 Dec – 3 Jan if budget-sensitive; mid-November and mid-February offer identical weather at half the tariff.",
        "Check whether OTA quotes include 12% or 18% Indian hotel GST before clicking through to pay.",
        "Pre-arrange airport transfers via GoaMiles or your hotel to avoid surge-priced curbside haggling.",
      ],
    },
  },
  {
    slug: "udaipur-jaipur-royal-honeymoon-stays",
    title: "Udaipur & Jaipur: The Thoughtful Heritage & Honeymoon Playbook",
    city: "Udaipur",
    country: "India",
    category: "Honeymoon & Stays",
    readTimeMinutes: 8,
    coverImage: IMG.udaipurHero,
    excerpt:
      "How to pair Lake Pichola’s candlelit sandstone palaces with Jaipur’s craft-filled havelis—without rushing between forts or overpaying on peak tariffs.",
    metaTitle: "Udaipur & Jaipur Luxury Heritage & Honeymoon Guide | JetYatri",
    metaDescription:
      "Curated 5-day Udaipur and Jaipur itinerary covering heritage havelis, sunset boat rides, INR budget tiers, and private transfer options.",
    contentMarkdown:
      "Few journeys in India match the warmth of Rajasthan in winter. Begin amid Jaipur’s rosy sandstone ramparts and vibrant textile ateliers, then exhale beside Udaipur’s mirror-still Lake Pichola where brass lanterns shimmer across the water each dusk.",
    sections: [
      {
        heading: "Pacing the Two Cities",
        body: "Give Jaipur two lively nights for Amer Fort, Panna Meena ka Kund, and design-forward shopping, then dedicate three unhurried nights to Udaipur. Flying directly between JAI and UDR takes under an hour, while a chauffeur-driven SUV lets you pause at Chittorgarh or scenic Aravalli stops.",
        tips: [
          "Book Amer Fort at 8:00 AM and City Palace Udaipur at 9:30 AM for luminous, uncrowded photography.",
          "For milestone celebrations, JetYatri Privé arranges light jets from Delhi/Mumbai directly into Udaipur.",
        ],
      },
      {
        heading: "Picking the Right Heritage Stay",
        body: "In Udaipur, west-bank Lake Pichola properties offer iconic sunrise reflections of the City Palace, while Badi Lake resorts trade boat access for sweeping hill privacy at a third of the price. In Jaipur, Civil Lines and Bani Park stay noticeably quieter than the walled city.",
      },
    ],
    // Wrapped cleanly below
  },
  {
    slug: "manali-naggar-sissu-mountain-adventure",
    title: "Manali, Naggar & Sissu: Crisp Alpine Trails Without the Traffic",
    city: "Manali",
    country: "India",
    category: "Adventure",
    readTimeMinutes: 6,
    coverImage: IMG.manali,
    excerpt:
      "Skip Mall Road gridlock with cedar chalets in Old Manali, apple-orchard homestays in Naggar, and a jaw-dropping day drive through Atal Tunnel into Lahaul.",
    metaTitle: "Manali, Naggar & Sissu Travel Guide & INR Budget | JetYatri",
    metaDescription:
      "Best seasons, Atal Tunnel tips, packing checklist, Naggar trails, and smart INR budgets for planning your Manali Himalayan escape.",
    contentMarkdown:
      "The secret to loving Manali is altitude and location. Base yourself above Old Manali’s deodar canopy or south in heritage-rich Naggar, and the Kullu Valley immediately transforms into a quiet playground of pine trails, steaming siddu, and snow-framed horizons.",
    sections: {
      bestTimeToVisit: "Mar – Jun (pleasant & green), Oct – Nov (crisp autumn), Dec – Feb (snowfall)",
      idealDuration: "4 – 5 Days",
      dailyBudgetRange: "₹3,500 – ₹12,000 / couple / day",
      gettingThere:
        "Overnight Volvo or private SUV from Delhi/Chandigarh (7–8 hrs from Chandigarh via Kiratpur–Manali four-lane highway), or fly to Bhuntar (KUU, 50 km away).",
      sections: [
        {
          heading: "Crossing Atal Tunnel to Sissu",
          body: "At 9.02 km, the Atal Tunnel whisks you from lush green Solang into Lahaul’s stark, sunlit Himalayan amphitheatre in 15 minutes. Leave by 7:30 AM to enjoy Sissu Lake and the cascading waterfall in glassy stillness before afternoon traffic builds.",
          tips: [
            "Carry valid government ID and check local winter 4×4 advisories after fresh snow.",
            "Stay hydrated—Sissu sits above 3,100 m, so keep your first hour unhurried.",
          ],
        },
        {
          heading: "Why Naggar Deserves a Full Day",
          body: "Once the medieval capital of Kullu, Naggar charms with its 500-year-old Kath-Kuni timber castle, the tranquil Nicholas Roerich Art Gallery, and sunlit orchard trails leading toward Jana Waterfall.",
        },
      ],
      sampleItinerary: [
        { day: 1, title: "Old Manali & Hadimba Cedar Grove", summary: "Acclimatize gently, stroll beneath ancient deodars, and enjoy an evening chalet bonfire.", estimatedSpendInr: 7500 },
        { day: 2, title: "Atal Tunnel, Sissu & Solang Valley", summary: "Early drive into Lahaul, lakeside lunch, and optional ropeway or snow activities on return.", estimatedSpendInr: 9800 },
        { day: 3, title: "Naggar Castle & Orchard Walk", summary: "Explore heritage architecture, Kullu weaving looms, and a traditional Himachali thali.", estimatedSpendInr: 7200 },
      ],
      budgetTips: [
        "Confirm whether room heating is complimentary—some budget stays charge ₹400–₹800/night extra in winter.",
        "Book a dedicated local Innova/sedan for Sissu rather than piecemeal rides; split across 4 travellers it is very economical.",
      ],
    },
  },
  {
    slug: "munnar-kerala-budget-tea-estate-guide",
    title: "Munnar on a Smart Budget: Misty Tea Estates, Spices & Kerala Stays",
    city: "Munnar",
    country: "India",
    category: "Budget Guide",
    readTimeMinutes: 6,
    coverImage: IMG.kerala,
    excerpt:
      "Experience Kerala’s emerald highlands—from ₹3,150 spice-garden homestays to planter bungalows—with practical transport costs, Eravikulam tips, and food stops.",
    metaTitle: "Munnar Kerala Budget Travel Guide & Itinerary | JetYatri",
    metaDescription:
      "Everything you need for a value-packed Munnar trip: best time to visit, homestays vs tea bungalows, Kochi transfers, and a 3-day INR itinerary.",
    contentMarkdown:
      "Rolling at 1,600 metres above sea level, Munnar proves that luxury-grade scenery never requires an extravagant budget. Between fragrant cardamom homestays, KSRTC scenic buses, and sumptuous banana-leaf lunches, a couple can savour three serene nights comfortably under ₹22,000.",
    sections: {
      bestTimeToVisit: "September – March (lush post-monsoon mist & crisp 12–24°C weather)",
      idealDuration: "3 Days / 2–3 Nights",
      dailyBudgetRange: "₹4,000 – ₹11,000 / couple / day",
      gettingThere:
        "Cochin International Airport (COK) and Aluva railway station are ~105–110 km away (3.5–4 hrs by scenic ghat road).",
      sections: [
        {
          heading: "Where to Stay for Real Tea-Valley Views",
          body: "Skip crowded Munnar bus-stand hotels and look 15–25 minutes outward to Chithirapuram, Pothamedu, or Devikulam. You get quieter mornings, cool balcony mist, and significantly cleaner value per rupee.",
          tips: [
            "Book Eravikulam National Park entry tickets online ahead of time to avoid morning gate queues.",
            "Remember Eravikulam pauses briefly in Feb–Mar for the Nilgiri tahr calving season.",
          ],
        },
        {
          heading: "Buying Authentic Tea & Spices",
          body: "Skip flashy highway commission stalls and buy orthodox leaf tea, green cardamom, and Tellicherry black pepper directly from cooperative outlets or your host’s working estate.",
        },
      ],
      sampleItinerary: [
        { day: 1, title: "Kochi Drive, Waterfalls & Pothamedu", summary: "Pause at Cheeyappara Falls, check into your estate stay, and watch sunset mist roll across the ridges.", estimatedSpendInr: 6800 },
        { day: 2, title: "Eravikulam & Mattupetty Loop", summary: "Morning Nilgiri tahr walk, Tea Museum tasting, and peaceful afternoon drive past Kundala Lake.", estimatedSpendInr: 6200 },
        { day: 3, title: "Lockhart Gap & Spice Garden", summary: "Sunrise viewpoint, cardamom-trail walk, and souvenir tea shopping before heading back to Kochi.", estimatedSpendInr: 5400 },
      ],
      budgetTips: [
        "Pair Munnar with 1 night in Fort Kochi or Alleppey if flying in from North India to maximize airfare value.",
        "Order local Kerala meals (₹180–₹320) and appam-stew breakfasts instead of hotel continental menus.",
      ],
    },
  },
  {
    slug: "rishikesh-yoga-rafting-ganges-guide",
    title: "Rishikesh Reset: Sunrise Yoga, River Rapids & Quiet Ganges Ghats",
    city: "Rishikesh",
    country: "India",
    category: "Adventure",
    readTimeMinutes: 6,
    coverImage: IMG.rishikeshSunset,
    excerpt:
      "Balance exhilarating Shivpuri white-water rafting with contemplative Parmarth Niketan aarti, Kunjapuri sunrise views, and calm riverside sanctuaries.",
    metaTitle: "Rishikesh Travel Guide: Yoga, Rafting & Stays | JetYatri",
    metaDescription:
      "Plan a refreshing 3-day Rishikesh getaway with rafting seasons, best ghats, Tapovan vs Shivpuri stays, and INR spend estimates.",
    contentMarkdown:
      "Where the Himalayan foothills open and the Ganges glows glacial jade, Rishikesh effortlessly blends adrenaline and stillness. Spend your morning paddling sparkling rapids, your afternoon reading in a sunlit Tapovan café, and your dusk wrapped in temple bells.",
    sections: {
      bestTimeToVisit: "September – November & February – May",
      idealDuration: "2 – 3 Nights",
      dailyBudgetRange: "₹4,000 – ₹14,000 / couple / day",
      gettingThere:
        "Jolly Grant Airport, Dehradun (DED) is 45 minutes away; Haridwar Junction and Yog Nagari Rishikesh connect directly to Delhi by Vande Bharat/Shatabdi.",
      sections: [
        {
          heading: "Tapovan vs. Shivpuri",
          body: "Tapovan is lively, walkable, and packed with yoga shalas, bakeries, and budget-friendly stays. Shivpuri and Byasi sit 14–25 km upstream, trading cafés for forested silence, private pebble beaches, and serene wellness resorts.",
        },
        {
          heading: "Rafting Safety & Seasons",
          body: "The 16 km Shivpuri-to-Laxman Jhula stretch is the sweet spot for first-timers and thrill-seekers alike (Grade II–III, typically ₹1,000–₹1,800/person). Always choose Uttarakhand-tourism-licensed operators with safety kayakers.",
        },
      ],
      sampleItinerary: [
        { day: 1, title: "Beatles Ashram & Ganga Aarti", summary: "Arrive, stroll mossy meditation domes, and attend dusk aarti at Parmarth Niketan or Triveni Ghat.", estimatedSpendInr: 8200 },
        { day: 2, title: "Shivpuri Rafting & Sound Healing", summary: "Morning rapids, sattvic Garhwali lunch, Neer Garh trail, and restorative evening sound bath.", estimatedSpendInr: 9500 },
        { day: 3, title: "Kunjapuri Sunrise & Spa", summary: "Pre-dawn drive for snow-peak views, followed by Ayurvedic massage and departure.", estimatedSpendInr: 6800 },
      ],
      budgetTips: [
        "Rishikesh is alcohol-free and strictly vegetarian—book cafés overlooking the river for memorable ₹600–₹900 meals for two.",
        "If continuing onward to Kedarnath or Badrinath, ask JetYatri Privé about Dehradun helicopter charters.",
      ],
    },
  },
  {
    slug: "dubai-from-india-refined-5-day-guide",
    title: "Dubai from India, Refined: Quiet Luxury, Old Creek & Smart INR Planning",
    city: "Dubai",
    country: "United Arab Emirates",
    category: "Honeymoon & Stays",
    readTimeMinutes: 8,
    coverImage: IMG.dubai,
    excerpt:
      "Beyond the mega-malls: pair calm Palm Jumeirah beaches, Al Fahidi’s wind-tower alleys, Alserkal art galleries, and golden desert dunes with transparent INR budgeting.",
    metaTitle: "Dubai Travel Guide from India: Visa, INR Budget & Stays | JetYatri",
    metaDescription:
      "Practical Dubai guide for Indian travellers covering e-visa rules, Tourism Dirham fees, best areas to stay, and a balanced 4-day itinerary.",
    contentMarkdown:
      "Just three hours from Mumbai or Delhi, Dubai is remarkably effortless for Indian travellers—especially when you balance glittering skyline moments with serene sandstone courtyards in Al Fahidi, a conservation-reserve desert sunset, and an understated beachfront resort.",
    sections: {
      bestTimeToVisit: "November – March (ideal 18–27°C beach & desert weather)",
      idealDuration: "4 – 5 Nights",
      dailyBudgetRange: "₹18,000 – ₹48,000 / couple / day (excl. flights)",
      gettingThere:
        "Direct daily flights from Mumbai, Delhi, Bengaluru, Hyderabad, Kochi, and Chennai to DXB (3–4 hrs). Private charters also use Al Maktoum (DWC) VIP terminals.",
      sections: [
        {
          heading: "Visa, Forex & Hidden Local Fees",
          body: "Indian passport holders carrying a valid US visa/green card or UK/EU residency can use visa-on-arrival; others should apply for a tourist e-visa 7–10 days ahead. Budget AED 10–20 per room per night for Dubai’s mandatory Tourism Dirham paid directly at check-in, and always pay in AED on a zero-forex-markup card.",
        },
        {
          heading: "Balancing Old & New Dubai",
          body: "Dedicate one morning to a 1-AED wooden abra across Dubai Creek, the coffee museum in Al Fahidi, and fragrant spice lanes. Contrast that with golden-hour dune drives in a protected desert reserve and contemporary galleries at Alserkal Avenue.",
        },
      ],
      sampleItinerary: [
        { day: 1, title: "Palm Jumeirah & Downtown Dusk", summary: "Resort check-in, afternoon beach unwind, Burj Khalifa sunset slot, and fountain-view dinner.", estimatedSpendInr: 34000 },
        { day: 2, title: "Al Fahidi Creek & Desert Safari", summary: "Morning abra ride and souks; afternoon conservation-reserve safari and starlit camp dinner.", estimatedSpendInr: 36000 },
        { day: 3, title: "Alserkal Art & Madinat Jumeirah", summary: "Specialty coffee, galleries, shaded waterways, and evening Dubai Marina promenade.", estimatedSpendInr: 31000 },
        { day: 4, title: "Spa Morning & Departure", summary: "Hammam ritual, souvenir dates & oud shopping, and smooth transfer to DXB/DWC.", estimatedSpendInr: 22000 },
      ],
      budgetTips: [
        "Pick up a silver Nol card for spotless, fast Dubai Metro travel between Downtown, Marina, and Old Dubai.",
        "Pre-book Museum of the Future and Burj Khalifa prime sunset slots at least 2 weeks ahead.",
      ],
    },
  },
  {
    slug: "bali-for-indian-travellers-budget-and-villas",
    title: "Bali for Indian Travellers: Ubud Pool Villas, e-VOA & INR Budget Guide",
    city: "Bali",
    country: "Indonesia",
    category: "Budget Guide",
    readTimeMinutes: 7,
    coverImage: IMG.bali,
    excerpt:
      "How to unlock extraordinary private-pool-villa value in Ubud and Uluwatu, navigate Indonesia’s e-VOA and tourist levy, and eat gloriously—vegetarian included.",
    metaTitle: "Bali Travel Guide for Indians: Budget, e-VOA & Villas | JetYatri",
    metaDescription:
      "Complete Bali planning guide in INR: Ubud vs Uluwatu split, e-VOA checklist, private driver costs, vegetarian dining, and multi-OTA villa deals.",
    contentMarkdown:
      "Few international destinations stretch the Indian rupee as gracefully as Bali. From serene jungle-canopy pool villas in Ubud to dramatic limestone sunsets in Uluwatu, thoughtful planning lets you enjoy five-star warmth at a fraction of European or Maldivian tariffs.",
    sections: {
      bestTimeToVisit: "April – October (dry, sunny season with gentle breezes)",
      idealDuration: "5 – 6 Nights",
      dailyBudgetRange: "₹10,000 – ₹26,000 / couple / day (excl. flights)",
      gettingThere:
        "Direct flights from Bengaluru/Mumbai/Delhi (or 1-stop via Singapore/Kuala Lumpur) into Ngurah Rai International Airport, Denpasar (DPS).",
      sections: [
        {
          heading: "Entry Checklist for Indian Passports",
          body: "Complete three quick steps online 48–72 hours before departure: Indonesia’s Electronic Visa on Arrival (e-VOA), the Bali Tourism Levy (IDR 150,000), and the digital customs/arrival declaration. Ensure at least 6 months of passport validity.",
        },
        {
          heading: "The Ideal Split: 3 Nights Ubud + 2 Nights Coast",
          body: "Start inland near Sayan or Tegallalang for sunrise ridge walks, water temples, and affordable 90-minute Balinese massages. Finish in Uluwatu for dramatic cliffside coves and the Kecak fire dance—or Seminyak for walkable boutiques and sunset dining.",
        },
      ],
      sampleItinerary: [
        { day: 1, title: "Arrive DPS & Transfer to Ubud", summary: "Scenic drive north, settle into your pool villa, and enjoy a gentle Balinese welcome massage.", estimatedSpendInr: 18500 },
        { day: 2, title: "Campuhan Ridge, Terraces & Tirta Empul", summary: "Early walk, Tegallalang rice tiers, sacred spring temple, and Kintamani coffee lunch.", estimatedSpendInr: 17000 },
        { day: 3, title: "Ubud Culture & Jungle Dining", summary: "Saraswati lotus temple, artisan market, cooking class or spa, and lantern-lit dinner.", estimatedSpendInr: 16500 },
        { day: 4, title: "Uluwatu Cliffs & Kecak Sunset", summary: "Head south for turquoise coves, iconic cliffside Kecak dance, and Jimbaran beach supper.", estimatedSpendInr: 19000 },
      ],
      budgetTips: [
        "Hire a full-day private car & driver (~₹3,200–₹4,200 for 8–10 hrs) for temple circuits rather than hailing ad-hoc taxis.",
        "Ubud is paradise for Indian vegetarians—look for plant-forward warungs, gado-gado, and temple-fresh smoothie bowls.",
        "Keep a small stack of IDR cash for temple sarong donations, parking, and local warungs.",
      ],
    },
  },
];

// Normalize the Udaipur guide structured sections cleanly
const UDAIPUR_STRUCTURED = {
  bestTimeToVisit: "October – March (crisp mornings, golden 14–28°C evenings)",
  idealDuration: "5 Days (2 Jaipur + 3 Udaipur)",
  dailyBudgetRange: "₹10,000 – ₹38,000 / couple / day",
  gettingThere:
    "Fly into Jaipur (JAI) or drive 3.5 hrs from Delhi via NE-4. Connect to Udaipur (UDR) by a 55-min flight or a scenic 6-hr chauffeur-driven SUV.",
  sections: [
    {
      heading: "Pacing the Two Cities",
      body: "Give Jaipur two lively nights for Amer Fort, Panna Meena ka Kund, and design-forward shopping, then dedicate three unhurried nights to Udaipur. Flying directly between JAI and UDR takes under an hour, while a chauffeur-driven SUV lets you pause at scenic Aravalli heritage stops.",
      tips: [
        "Book Amer Fort at 8:00 AM and City Palace Udaipur at 9:30 AM for luminous, uncrowded photography.",
        "For milestone celebrations, JetYatri Privé arranges light jets from Delhi or Mumbai directly into Udaipur.",
      ],
    },
    {
      heading: "Picking the Right Heritage Stay",
      body: "In Udaipur, west-bank Lake Pichola properties offer iconic sunrise reflections of the City Palace, while Badi Lake resorts trade boat access for sweeping hill privacy at a third of the price. In Jaipur, Civil Lines and Bani Park stay noticeably quieter than the walled city.",
      tips: [
        "Compare partner rates carefully—palace suites often vary by ₹2,500–₹4,000/night across OTAs.",
        "Book Lake Pichola sunset boat cruises 24 hours in advance during winter wedding season.",
      ],
    },
  ],
  sampleItinerary: [
    { day: 1, title: "Jaipur Arrival & Pink City Glow", summary: "Hawa Mahal, Jantar Mantar, C-Scheme boutiques, and candlelit haveli courtyard dinner.", estimatedSpendInr: 17500 },
    { day: 2, title: "Amer Fort, Stepwell & Nahargarh", summary: "Early Sheesh Mahal tour, Anokhi block-print museum, and panoramic sunset over Jaipur.", estimatedSpendInr: 18000 },
    { day: 3, title: "Hop to Udaipur & Lake Pichola", summary: "Arrive by afternoon, settle into your lakeside stay, and take a sunset boat ride past Jag Mandir.", estimatedSpendInr: 26500 },
    { day: 4, title: "City Palace, Art & Monsoon Palace", summary: "Morning palace courtyards, miniature-painting studio, spa unwind, and Sajjangarh dusk.", estimatedSpendInr: 25000 },
  ],
  budgetTips: [
    "Purchase Jaipur’s 2-day Composite Monument Ticket to save both money and ticket-counter waits.",
    "Check auspicious Indian wedding dates in Nov–Feb; shifting by 3 days can save 25–35% on 5-star heritage rooms.",
  ],
};

const DEFAULT_SETTINGS = [
  { key: "ads_enabled", value: "true" },
  { key: "ads_home_enabled", value: "true" },
  { key: "ads_guides_enabled", value: "true" },
  { key: "adsense_publisher_id", value: "" },
  { key: "adsense_slot_home", value: "" },
  { key: "adsense_slot_guide", value: "" },
  { key: "announcement_enabled", value: "true" },
  {
    key: "featured_announcement",
    value:
      "Compare verified multi-OTA hotel rates in INR with zero JetYatri markup · Bespoke charters: jetyatri@gmail.com",
  },
  {
    key: "charter_response_sla",
    value: "Within 45 minutes (24×7 Aviation Desk)",
  },
  { key: "support_hours", value: "Mon – Sun, 8:00 AM – 10:00 PM IST" },
];

const SAMPLE_ENQUIRIES = [
  {
    referenceCode: "JY-VIP-4108",
    category: CharterCategory.PRIVATE_JET,
    originCity: "Mumbai",
    destinationCity: "Udaipur",
    travelDate: "2026-11-18",
    returnDate: "2026-11-21",
    passengers: 6,
    vehicleOrAircraftPref: "Embraer Phenom 300E",
    estimatedBudgetInr: 1450000,
    fullName: "Rohan Malhotra",
    email: "rohan.malhotra@example.com",
    phone: "+91 98201 44108",
    notes: "Family wedding weekend; require tarmac-side SUV pickup at Udaipur airport.",
    status: EnquiryStatus.QUOTED,
    adminNotes: "Shared 2 NSOP options (Phenom 300E & CJ2+) with itemized GST quote.",
  },
  {
    referenceCode: "JY-VIP-5293",
    category: CharterCategory.HELICOPTER,
    originCity: "Dehradun",
    destinationCity: "Kedarnath & Badrinath",
    travelDate: "2026-10-12",
    returnDate: "2026-10-12",
    passengers: 4,
    vehicleOrAircraftPref: "Airbus H125 (AS350 B3e)",
    estimatedBudgetInr: 600000,
    fullName: "Meera Kulkarni",
    email: "meera.kulkarni@example.com",
    phone: "+91 98450 55293",
    notes: "Same-day Do Dham yatra with two senior citizens; VIP darshan assistance requested.",
    status: EnquiryStatus.NEW,
    adminNotes: null,
  },
  {
    referenceCode: "JY-VIP-6714",
    category: CharterCategory.LUXURY_CAR,
    originCity: "New Delhi",
    destinationCity: "Jaipur",
    travelDate: "2026-11-04",
    returnDate: "2026-11-06",
    passengers: 3,
    vehicleOrAircraftPref: "Mercedes-Maybach S580 / S-Class",
    estimatedBudgetInr: 95000,
    fullName: "Vikramaditya Nair",
    email: "v.nair@example.com",
    phone: "+91 98111 66714",
    notes: "3-day executive & heritage stay transfer via NE-4 expressway, GST invoice needed.",
    status: EnquiryStatus.BOOKED,
    adminNotes: "Confirmed S-Class LWB with senior chauffeur; invoice settled.",
  },
];

async function main() {
  console.log("Seeding JetYatri PostgreSQL database...");

  for (const h of HOTELS) {
    const hotel = await prisma.hotel.upsert({
      where: { slug: h.slug },
      create: {
        slug: h.slug,
        name: h.name,
        city: h.city,
        stateOrRegion: h.stateOrRegion,
        country: h.country,
        starRating: h.starRating,
        guestRating: h.guestRating,
        reviewCount: h.reviewCount,
        propertyType: h.propertyType,
        shortDescription: h.shortDescription,
        description: h.description,
        address: h.address,
        latitude: h.latitude,
        longitude: h.longitude,
        amenities: h.amenities,
        highlights: h.highlights,
        roomOptions: h.roomOptions,
        images: h.images,
        featured: h.featured,
      },
      update: {
        name: h.name,
        city: h.city,
        stateOrRegion: h.stateOrRegion,
        country: h.country,
        starRating: h.starRating,
        guestRating: h.guestRating,
        reviewCount: h.reviewCount,
        propertyType: h.propertyType,
        shortDescription: h.shortDescription,
        description: h.description,
        address: h.address,
        latitude: h.latitude,
        longitude: h.longitude,
        amenities: h.amenities,
        highlights: h.highlights,
        roomOptions: h.roomOptions,
        images: h.images,
        featured: h.featured,
      },
    });

    for (const p of h.partners) {
      await prisma.partnerPrice.upsert({
        where: {
          hotelId_partnerName_roomName: {
            hotelId: hotel.id,
            partnerName: p.partnerName,
            roomName: p.roomName,
          },
        },
        create: {
          hotelId: hotel.id,
          partnerName: p.partnerName,
          roomName: p.roomName,
          priceInr: p.priceInr,
          taxesIncluded: p.taxesIncluded,
          freeCancellation: p.freeCancellation,
          breakfastIncluded: p.breakfastIncluded,
          deepLinkUrl: p.deepLinkUrl,
        },
        update: {
          priceInr: p.priceInr,
          taxesIncluded: p.taxesIncluded,
          freeCancellation: p.freeCancellation,
          breakfastIncluded: p.breakfastIncluded,
          deepLinkUrl: p.deepLinkUrl,
        },
      });
    }
  }

  for (const g of GUIDES) {
    const structured =
      g.slug === "udaipur-jaipur-royal-honeymoon-stays"
        ? UDAIPUR_STRUCTURED
        : g.sections;
    await prisma.destinationGuide.upsert({
      where: { slug: g.slug },
      create: {
        slug: g.slug,
        title: g.title,
        city: g.city,
        country: g.country,
        category: g.category,
        readTimeMinutes: g.readTimeMinutes,
        coverImage: g.coverImage,
        excerpt: g.excerpt,
        contentMarkdown: g.contentMarkdown,
        sections: structured,
        metaTitle: g.metaTitle,
        metaDescription: g.metaDescription,
        published: true,
      },
      update: {
        title: g.title,
        city: g.city,
        country: g.country,
        category: g.category,
        readTimeMinutes: g.readTimeMinutes,
        coverImage: g.coverImage,
        excerpt: g.excerpt,
        contentMarkdown: g.contentMarkdown,
        sections: structured,
        metaTitle: g.metaTitle,
        metaDescription: g.metaDescription,
      },
    });
  }

  for (const s of DEFAULT_SETTINGS) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      create: s,
      update: {},
    });
  }

  for (const e of SAMPLE_ENQUIRIES) {
    await prisma.charterEnquiry.upsert({
      where: { referenceCode: e.referenceCode },
      create: e,
      update: {},
    });
  }

  const existingClicks = await prisma.affiliateClick.count();
  if (existingClicks === 0) {
    const sampleClicks = [
      { hotelSlug: "pichola-sandstone-palace-udaipur", hotelName: "Pichola Sandstone Palace", city: "Udaipur", partnerName: "Agoda", subId: "seed-home-1" },
      { hotelSlug: "casa-laterita-villas-goa", hotelName: "Casa Laterita Boutique Villas", city: "Goa", partnerName: "Booking.com", subId: "seed-home-2" },
      { hotelSlug: "gulab-bagh-heritage-haveli-jaipur", hotelName: "Gulab Bagh Heritage Haveli", city: "Jaipur", partnerName: "MakeMyTrip Partner", subId: "seed-city-3" },
      { hotelSlug: "deodar-crest-cedar-chalets-manali", hotelName: "Deodar Crest Cedar Chalets", city: "Manali", partnerName: "Agoda", subId: "seed-planner-4" },
      { hotelSlug: "nilgiri-mist-tea-bungalow-munnar", hotelName: "Nilgiri Mist Tea Bungalow", city: "Munnar", partnerName: "Trip.com", subId: "seed-detail-5" },
      { hotelSlug: "sayan-canopy-pool-villas-bali", hotelName: "Sayan Canopy Pool Villas", city: "Bali", partnerName: "Agoda", subId: "seed-home-6" },
      { hotelSlug: "marigold-palms-beach-resort-goa", hotelName: "Marigold Palms Beach Resort", city: "Goa", partnerName: "MakeMyTrip Partner", subId: "seed-planner-7" },
      { hotelSlug: "al-maha-travertine-cove-dubai", hotelName: "Al Maha Travertine Cove", city: "Dubai", partnerName: "Trip.com", subId: "seed-city-8" },
    ];
    await prisma.affiliateClick.createMany({
      data: sampleClicks.map((c, i) => ({
        ...c,
        targetUrl: `https://www.agoda.com/search?textToSearch=${encodeURIComponent(c.hotelName)}`,
        userAgent: "JetYatri-Seed/1.0",
        createdAt: new Date(Date.now() - (i + 1) * 3_600_000 * 5),
      })),
    });
  }

  const [hotelCount, priceCount, guideCount, settingCount, enquiryCount] =
    await Promise.all([
      prisma.hotel.count(),
      prisma.partnerPrice.count(),
      prisma.destinationGuide.count(),
      prisma.siteSetting.count(),
      prisma.charterEnquiry.count(),
    ]);

  console.log(
    `Seed complete: ${hotelCount} hotels, ${priceCount} partner prices, ${guideCount} guides, ${settingCount} settings, ${enquiryCount} charter enquiries.`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
