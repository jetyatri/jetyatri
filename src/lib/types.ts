export type PropertyTypeValue =
  | "RESORT"
  | "BOUTIQUE_HOTEL"
  | "VILLA"
  | "HOMESTAY"
  | "HERITAGE";

export type CharterCategoryValue =
  | "PRIVATE_JET"
  | "HELICOPTER"
  | "LUXURY_CAR";

export type EnquiryStatusValue = "NEW" | "QUOTED" | "BOOKED" | "CLOSED";

export type TravelStyleKey = "budget" | "couple" | "family" | "luxury";

export interface RoomOption {
  name: string;
  occupancy: string;
  bedInfo: string;
  mealPlan: string;
  sizeSqFt?: number;
  basePriceInr: number;
  perks?: string[];
}

export interface PartnerPriceDTO {
  id: string;
  hotelId: string;
  partnerName: string;
  roomName: string;
  priceInr: number;
  taxesIncluded: boolean;
  freeCancellation: boolean;
  breakfastIncluded: boolean;
  deepLinkUrl: string;
  updatedAt: string;
  isLowest?: boolean;
}

export interface HotelDTO {
  id: string;
  slug: string;
  name: string;
  city: string;
  stateOrRegion: string;
  country: string;
  starRating: number;
  guestRating: number;
  reviewCount: number;
  propertyType: PropertyTypeValue;
  shortDescription: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  amenities: string[];
  highlights: string[];
  roomOptions: RoomOption[];
  images: string[];
  featured: boolean;
  lowestPriceInr: number;
  highestPriceInr: number;
  savingsInr: number;
  lowestPartnerName: string | null;
  partnerPrices: PartnerPriceDTO[];
  liveRateHint?: {
    source: string;
    avgPriceInr: number;
    cachedAt: string;
  } | null;
}

export interface HotelSearchParams {
  q?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  stars?: number[];
  minRating?: number;
  propertyType?: PropertyTypeValue[];
  amenity?: string[];
  sort?: "recommended" | "price_asc" | "price_desc" | "rating_desc";
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  rooms?: number;
  featured?: boolean;
  limit?: number;
}

export interface GuideSection {
  heading: string;
  body: string;
  tips?: string[];
}

export interface GuideItineraryDay {
  day: number;
  title: string;
  summary: string;
  estimatedSpendInr: number;
}

export interface GuideStructuredData {
  bestTimeToVisit: string;
  idealDuration: string;
  dailyBudgetRange: string;
  gettingThere: string;
  sections: GuideSection[];
  sampleItinerary: GuideItineraryDay[];
  budgetTips: string[];
}

export interface GuideDTO {
  id: string;
  slug: string;
  title: string;
  city: string;
  country: string;
  category: string;
  readTimeMinutes: number;
  coverImage: string;
  excerpt: string;
  contentMarkdown: string;
  sections: GuideStructuredData;
  metaTitle: string;
  metaDescription: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettingsMap {
  ads_enabled: string;
  ads_home_enabled: string;
  ads_guides_enabled: string;
  adsense_publisher_id: string;
  adsense_slot_home: string;
  adsense_slot_guide: string;
  announcement_enabled: string;
  featured_announcement: string;
  charter_response_sla: string;
  support_hours: string;
}

export interface CharterEnquiryDTO {
  id: string;
  referenceCode: string;
  category: CharterCategoryValue;
  originCity: string;
  destinationCity: string;
  travelDate: string;
  returnDate: string | null;
  passengers: number;
  vehicleOrAircraftPref: string | null;
  estimatedBudgetInr: number | null;
  fullName: string;
  email: string;
  phone: string;
  notes: string | null;
  status: EnquiryStatusValue;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TrendingDestinationDTO {
  slug: string;
  city: string;
  stateOrRegion: string;
  country: string;
  tagline: string;
  bestTime: string;
  image: string;
  startingPriceInr: number;
  hotelCount: number;
}
