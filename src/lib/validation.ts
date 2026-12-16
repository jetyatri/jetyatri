import { z } from "zod";

export const propertyTypeEnum = z.enum([
  "RESORT",
  "BOUTIQUE_HOTEL",
  "VILLA",
  "HOMESTAY",
  "HERITAGE",
]);

export const charterCategoryEnum = z.enum([
  "PRIVATE_JET",
  "HELICOPTER",
  "LUXURY_CAR",
]);

export const enquiryStatusEnum = z.enum([
  "NEW",
  "QUOTED",
  "BOOKED",
  "CLOSED",
]);

export const safeHttpUrlSchema = z
  .string()
  .trim()
  .url("Please enter a valid URL.")
  .refine((val) => {
    try {
      const u = new URL(val);
      return u.protocol === "https:" || u.protocol === "http:";
    } catch {
      return false;
    }
  }, "URL must begin with http:// or https://");

export const safeImageUrlSchema = z
  .string()
  .trim()
  .min(1, "Image URL is required.")
  .refine((val) => {
    if (val.startsWith("/") && !val.startsWith("//")) return true;
    try {
      const u = new URL(val);
      return u.protocol === "https:" || u.protocol === "http:";
    } catch {
      return false;
    }
  }, "Image must be a root-relative path or http(s) URL.");

const isoDateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format.");

export const hotelSearchQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  city: z.string().trim().max(80).optional(),
  minPrice: z.coerce.number().int().min(0).max(5_000_000).optional(),
  maxPrice: z.coerce.number().int().min(0).max(5_000_000).optional(),
  stars: z.string().trim().max(40).optional(),
  minRating: z.coerce.number().min(0).max(10).optional(),
  propertyType: z.string().trim().max(120).optional(),
  amenity: z.string().trim().max(300).optional(),
  sort: z
    .enum(["recommended", "price_asc", "price_desc", "rating_desc"])
    .optional(),
  checkIn: isoDateSchema.optional().or(z.literal("")),
  checkOut: isoDateSchema.optional().or(z.literal("")),
  guests: z.coerce.number().int().min(1).max(20).optional(),
  rooms: z.coerce.number().int().min(1).max(10).optional(),
  featured: z.enum(["true", "false"]).optional(),
  limit: z.coerce.number().int().min(1).max(60).optional(),
});

export const trackClickSchema = z.object({
  hotelSlug: z.string().trim().max(160).optional().nullable(),
  hotelName: z.string().trim().max(200).optional().nullable(),
  city: z.string().trim().max(100).optional().nullable(),
  partnerName: z.string().trim().min(1, "Partner name is required.").max(100),
  targetUrl: safeHttpUrlSchema,
  subId: z.string().trim().max(120).optional().nullable(),
});

export const charterEnquirySchema = z
  .object({
    category: charterCategoryEnum,
    originCity: z
      .string()
      .trim()
      .min(2, "Origin city is required.")
      .max(100),
    destinationCity: z
      .string()
      .trim()
      .min(2, "Destination city is required.")
      .max(100),
    travelDate: isoDateSchema,
    returnDate: isoDateSchema.optional().nullable().or(z.literal("")),
    passengers: z.coerce
      .number()
      .int()
      .min(1, "At least 1 passenger is required.")
      .max(60, "For groups above 60, please mention details in notes."),
    vehicleOrAircraftPref: z
      .string()
      .trim()
      .max(140)
      .optional()
      .nullable()
      .or(z.literal("")),
    estimatedBudgetInr: z
      .union([
        z.coerce.number().int().min(5_000).max(500_000_000),
        z.literal(""),
        z.null(),
        z.undefined(),
      ])
      .transform((v) => (typeof v === "number" && Number.isFinite(v) ? v : null)),
    fullName: z.string().trim().min(2, "Full name is required.").max(120),
    email: z.string().trim().email("Please enter a valid email address.").max(160),
    phone: z
      .string()
      .trim()
      .min(7, "Please enter a valid phone number.")
      .max(24)
      .regex(/^[+\d\s\-()]+$/, "Phone number contains invalid characters."),
    notes: z.string().trim().max(2000).optional().nullable().or(z.literal("")),
  })
  .refine(
    (data) => {
      if (!data.returnDate) return true;
      return data.returnDate >= data.travelDate;
    },
    {
      message: "Return date cannot be earlier than the departure date.",
      path: ["returnDate"],
    }
  );

export const contactMessageSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  phone: z
    .string()
    .trim()
    .max(24)
    .optional()
    .nullable()
    .or(z.literal("")),
  subject: z.string().trim().min(3, "Subject is required.").max(160),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters in your message.")
    .max(3000),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid admin email.").max(160),
  password: z.string().min(1, "Password is required.").max(200),
});

export const adminEnquiryPatchSchema = z.object({
  id: z.string().trim().min(1),
  status: enquiryStatusEnum.optional(),
  adminNotes: z.string().trim().max(3000).optional().nullable(),
});

export const adminCreateHotelSchema = z.object({
  kind: z.literal("hotel"),
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().max(160).optional(),
  city: z.string().trim().min(2).max(80),
  stateOrRegion: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(80).default("India"),
  starRating: z.coerce.number().int().min(1).max(5),
  guestRating: z.coerce.number().min(1).max(10),
  reviewCount: z.coerce.number().int().min(0).max(500_000).default(48),
  propertyType: propertyTypeEnum,
  shortDescription: z.string().trim().min(10).max(300),
  description: z.string().trim().min(20).max(5000),
  address: z.string().trim().min(5).max(300),
  latitude: z.coerce.number().min(-90).max(90).default(20.5937),
  longitude: z.coerce.number().min(-180).max(180).default(78.9629),
  amenities: z.array(z.string().trim().min(1).max(60)).min(1).max(30),
  highlights: z.array(z.string().trim().min(1).max(160)).max(12).default([]),
  images: z.array(safeImageUrlSchema).min(1).max(12),
  featured: z.boolean().default(false),
  initialPartner: z
    .object({
      partnerName: z.string().trim().min(1).max(80),
      roomName: z.string().trim().min(1).max(120),
      priceInr: z.coerce.number().int().min(500).max(5_000_000),
      taxesIncluded: z.boolean().default(false),
      freeCancellation: z.boolean().default(true),
      breakfastIncluded: z.boolean().default(true),
      deepLinkUrl: safeHttpUrlSchema,
    })
    .optional(),
});

export const adminCreatePriceSchema = z.object({
  kind: z.literal("price"),
  hotelId: z.string().trim().min(1),
  partnerName: z.string().trim().min(1).max(80),
  roomName: z.string().trim().min(1).max(120),
  priceInr: z.coerce.number().int().min(500).max(5_000_000),
  taxesIncluded: z.boolean().default(false),
  freeCancellation: z.boolean().default(false),
  breakfastIncluded: z.boolean().default(false),
  deepLinkUrl: safeHttpUrlSchema,
});

export const adminPatchDealSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("hotel"),
    id: z.string().trim().min(1),
    name: z.string().trim().min(2).max(160).optional(),
    featured: z.boolean().optional(),
    starRating: z.coerce.number().int().min(1).max(5).optional(),
    guestRating: z.coerce.number().min(1).max(10).optional(),
    shortDescription: z.string().trim().min(10).max(300).optional(),
  }),
  z.object({
    kind: z.literal("price"),
    id: z.string().trim().min(1),
    priceInr: z.coerce.number().int().min(500).max(5_000_000).optional(),
    roomName: z.string().trim().min(1).max(120).optional(),
    taxesIncluded: z.boolean().optional(),
    freeCancellation: z.boolean().optional(),
    breakfastIncluded: z.boolean().optional(),
    deepLinkUrl: safeHttpUrlSchema.optional(),
  }),
]);

export const adminGuideCreateSchema = z.object({
  title: z.string().trim().min(5).max(180),
  slug: z.string().trim().max(180).optional(),
  city: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(80).default("India"),
  category: z.string().trim().min(2).max(60),
  readTimeMinutes: z.coerce.number().int().min(1).max(45).default(6),
  coverImage: safeImageUrlSchema,
  excerpt: z.string().trim().min(15).max(500),
  contentMarkdown: z.string().trim().min(30).max(20_000),
  bestTimeToVisit: z.string().trim().max(120).default("October – March"),
  idealDuration: z.string().trim().max(80).default("3 – 4 Days"),
  dailyBudgetRange: z.string().trim().max(100).default("₹4,500 – ₹14,000 / day"),
  gettingThere: z
    .string()
    .trim()
    .max(400)
    .default("Connected by domestic flights, rail, and private highway transfers."),
  metaTitle: z.string().trim().max(180).optional(),
  metaDescription: z.string().trim().max(320).optional(),
  published: z.boolean().default(true),
});

export const adminGuidePatchSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(5).max(180).optional(),
  city: z.string().trim().min(2).max(80).optional(),
  country: z.string().trim().min(2).max(80).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  readTimeMinutes: z.coerce.number().int().min(1).max(45).optional(),
  coverImage: safeImageUrlSchema.optional(),
  excerpt: z.string().trim().min(15).max(500).optional(),
  contentMarkdown: z.string().trim().min(30).max(20_000).optional(),
  metaTitle: z.string().trim().max(180).optional(),
  metaDescription: z.string().trim().max(320).optional(),
  published: z.boolean().optional(),
});

const settingVal = z.string().trim().max(500);

export const adminSettingsPatchSchema = z.object({
  settings: z
    .object({
      ads_enabled: settingVal,
      ads_home_enabled: settingVal,
      ads_guides_enabled: settingVal,
      adsense_publisher_id: settingVal,
      adsense_slot_home: settingVal,
      adsense_slot_guide: settingVal,
      announcement_enabled: settingVal,
      featured_announcement: settingVal,
      charter_response_sla: settingVal,
      support_hours: settingVal,
    })
    .partial()
    .strict()
    .refine((obj) => Object.keys(obj).length > 0, {
      message: "Provide at least one setting to update.",
    }),
});
