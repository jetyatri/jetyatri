# JetYatri — Smart Stays, Tailored Trips & Private Charters

**JetYatri** is a full-stack, India-first travel metasearch, multi-OTA hotel price comparison, smart INR budget trip planner, and VIP charter concierge built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, and **PostgreSQL**.

- **Default Concierge & Support Email:** `jetyatri@gmail.com`
- **Currency:** India-first INR (`₹`) with Indian comma grouping (`₹12,450`, `₹1,25,000`)
- **Design System:** *Earthy Luxury + Aviation Gold* (`#FAF8F5` alabaster canvas, `#1B4332` botanical forest, `#C85A32` terracotta, `#B8860B` champagne gold)

---

## Key Features

- **Home (`/`)**: Multi-tab interactive hero search (Hotels & Stays, Budget Trip Planner, JetYatri Privé), trending destinations with starting INR rates, featured multi-OTA hotel comparison cards, interactive planner preview, Privé showcase, curated guides, and `SiteSetting`-driven `<AdSlot />`.
- **Hotel Metasearch & City Pages (`/hotels`, `/hotels/[city]`, `/hotel/[slug]`)**: Server-rendered initial data, live client filtering (INR price range, stars, guest rating, property type, amenities, sorting), full-screen lightbox photo gallery, side-by-side partner rates (Agoda, Booking.com, Trip.com, MakeMyTrip Partner), and tracked outbound clicks via `POST /api/track-click`.
- **Smart Budget Trip Planner (`/planner`)**: Live INR allocation across Accommodation, Food & Dining, Local Transport, Sightseeing & Activities, and Buffer; interactive SVG donut chart; matched stays within your nightly per-room cap; structured day-by-day itineraries; and one-click shareable URLs.
- **JetYatri Privé & Charter Directory (`/prive`, `/charters`)**: Two complete, tailored experiences covering Private Jets, Helicopters, and Luxury & Exotic Cars, complete with fleet comparison matrix, route benchmarks, `jetyatri@gmail.com` copy/mailto, and a `zod`-validated enquiry form (`POST /api/charter-enquiry`) issuing unique `JY-VIP-XXXX` receipts.
- **Destination Guides (`/guides`, `/guides/[slug]`)**: Searchable, category-filtered guides with structured sections, sample INR itineraries, budget tips, related hotels, and `Article` JSON-LD.
- **Trust & Legal (`/about`, `/contact`, `/privacy-policy`, `/terms`, `/affiliate-disclosure`)**: Complete policies and a PostgreSQL-backed contact form (`POST /api/contact`).
- **Admin Console (`/admin/login`, `/admin`)**: Protected with `crypto.scryptSync` + `crypto.timingSafeEqual` and HMAC-SHA256 signed HTTP-only cookies. Manage analytics, charter enquiry statuses/notes, hotels & partner prices, destination guides, and AdSense / announcement `SiteSetting` values.
- **SEO & Resilience**: Dynamic `sitemap.xml`, `robots.txt`, canonical/OpenGraph metadata, JSON-LD (`TravelAgency`, `Hotel`, `Article`), PostgreSQL `ApiCache` TTL caching, and sliding-window rate limiting on public APIs.

---

## 1. Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Edit .env and set DATABASE_URL, DIRECT_URL, ADMIN_EMAIL, ADMIN_PASSWORD, and SESSION_SECRET
# Locally, DATABASE_URL and DIRECT_URL can be the same connection string.

# 3. Generate Prisma Client & push schema to PostgreSQL
npx prisma generate
npx prisma db push

# 4. Seed realistic hotels (15), partner prices (60), guides (7), settings & sample records (idempotent)
npx tsx prisma/seed.ts

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verification Commands

```bash
npx prisma generate
npx tsc --noEmit
npm run lint
npm run build
```

---

## 2. Free PostgreSQL with Neon or Supabase

- **Neon (recommended for Vercel serverless):**
  1. Create a free project at [neon.tech](https://neon.tech) (choose `ap-south-1` Mumbai or `ap-southeast-1` Singapore for low India latency).
  2. Copy the **pooled** connection string (host contains `-pooler`) into `DATABASE_URL` and append `&pgbouncer=true` if it is not already there.
  3. Copy the **direct** connection string (no `-pooler`) into `DIRECT_URL`.
  4. Run `npx prisma db push && npx tsx prisma/seed.ts`.
- **Supabase:**
  1. Create a free project at [supabase.com](https://supabase.com) in Mumbai (`ap-south-1`).
  2. Under **Project Settings → Database**, copy the URI (Session/Transaction pooler; append `?pgbouncer=true` if using port `6543` for Prisma runtime).
  3. Run `npx prisma db push && npx tsx prisma/seed.ts`.

---

## 3. Travelpayouts API Setup

1. Sign up at [travelpayouts.com](https://www.travelpayouts.com) and join hotel programs (Agoda, Booking.com, Trip.com, Hotellook, etc.).
2. Find your credentials under **Profile → API token** and **Projects**:
   - `TRAVELPAYOUTS_TOKEN` — your API access token (`X-Access-Token`).
   - `TRAVELPAYOUTS_MARKER` — your affiliate marker ID.
   - `TRAVELPAYOUTS_TRS` — your project/traffic-source ID (used by `POST https://api.travelpayouts.com/links/v1/create`).
3. Add them to `.env` (and Vercel Environment Variables).
4. **Without keys:** JetYatri automatically falls back to deterministic tracked URLs (`utm_source=jetyatri`, `sub_id=...`) and serves your PostgreSQL-seeded hotel/OTA catalog without errors.

---

## 4. Deploy Free on GitHub + Vercel (`.vercel.app`)

1. Push this repository to GitHub (confirm `.env` is gitignored).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Add all environment variables from `.env.example`:
   - `DATABASE_URL` (Neon pooled) and `DIRECT_URL` (Neon direct)
   - `NEXT_PUBLIC_SITE_URL` (e.g. `https://jetyatri.vercel.app` — later update to your custom domain like `https://jetyatri.com` with zero code changes)
   - `NEXT_PUBLIC_SUPPORT_EMAIL=jetyatri@gmail.com`
   - `NEXT_PUBLIC_CHARTER_EMAIL=jetyatri@gmail.com`
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET` (generate with `openssl rand -hex 32`)
   - Optional: `TRAVELPAYOUTS_*`, `RESEND_API_KEY` or `SMTP_*`
4. Leave the build command as `npm run build` (`prisma generate` already runs first).
5. Deploy, then from your machine run once:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```
   with `DATABASE_URL` and `DIRECT_URL` pointing at the Neon database.

---

## 5. Google Search Console Submission

1. Open [search.google.com/search-console](https://search.google.com/search-console) and add your **URL prefix** property (e.g. `https://jetyatri.vercel.app` or your custom domain).
2. Verify ownership via HTML tag or DNS TXT record (for custom domains).
3. Navigate to **Sitemaps** and submit:
   ```text
   sitemap.xml
   ```
   JetYatri dynamically includes all static routes, `/hotels/[city]` pages, `/hotel/[slug]` pages, and published `/guides/[slug]` articles while keeping `/admin` and `/api/admin/*` disallowed in `robots.txt`.
