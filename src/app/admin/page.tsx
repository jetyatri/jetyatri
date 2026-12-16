import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { serializeGuide } from "@/lib/guides";
import { serializeHotel } from "@/lib/hotels";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { getTravelpayoutsConfig } from "@/lib/travelpayouts";
import { AdminClient } from "./AdminClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Console",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [
    totalClicks,
    partnerGroups,
    cityGroups,
    recentClicks,
    recentContacts,
    enquiries,
    hotels,
    guides,
    settings,
  ] = await Promise.all([
    prisma.affiliateClick.count(),
    prisma.affiliateClick.groupBy({
      by: ["partnerName"],
      _count: { partnerName: true },
      orderBy: { _count: { partnerName: "desc" } },
    }),
    prisma.affiliateClick.groupBy({
      by: ["city"],
      _count: { city: true },
      orderBy: { _count: { city: "desc" } },
      take: 8,
    }),
    prisma.affiliateClick.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.charterEnquiry.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.hotel.findMany({
      include: { partnerPrices: { orderBy: { priceInr: "asc" } } },
      orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
    }),
    prisma.destinationGuide.findMany({
      orderBy: { updatedAt: "desc" },
    }),
    getSiteSettings(),
  ]);

  const tp = getTravelpayoutsConfig();

  return (
    <AdminClient
      adminEmail={session.email}
      travelpayoutsConfigured={tp.configured}
      totalClicks={totalClicks}
      clicksByPartner={partnerGroups.map((g) => ({
        name: g.partnerName,
        count: g._count.partnerName,
      }))}
      clicksByCity={cityGroups
        .filter((g) => Boolean(g.city))
        .map((g) => ({
          name: g.city || "Other",
          count: g._count.city,
        }))}
      recentClicks={recentClicks.map((c) => ({
        id: c.id,
        hotelSlug: c.hotelSlug,
        hotelName: c.hotelName,
        city: c.city,
        partnerName: c.partnerName,
        subId: c.subId,
        createdAt: c.createdAt.toISOString(),
      }))}
      recentContacts={recentContacts.map((m) => ({
        id: m.id,
        fullName: m.fullName,
        email: m.email,
        phone: m.phone,
        subject: m.subject,
        message: m.message,
        createdAt: m.createdAt.toISOString(),
      }))}
      initialEnquiries={enquiries.map((e) => ({
        ...e,
        createdAt: e.createdAt.toISOString(),
        updatedAt: e.updatedAt.toISOString(),
      }))}
      initialHotels={hotels.map((h) => serializeHotel(h))}
      initialGuides={guides.map(serializeGuide)}
      initialSettings={settings}
    />
  );
}
