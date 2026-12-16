import { db } from "@/lib/db";
import { DiscoverPanel } from "@/components/festsync/discover-panel";
import { getActivePromotionTierMap } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<{ city?: string }> }) {
  const sp = await searchParams;
  const initialCity = sp.city || null;
  const now = new Date();
  const start = new Date(now); start.setDate(now.getDate() - 1);
  const end = new Date(now); end.setDate(now.getDate() + 90);
  const [events, categories, promoMap] = await Promise.all([
    db.event.findMany({ where: { status: "APPROVED", startDate: { gte: start, lte: end } }, include: { category: true, organizer: true }, orderBy: { startDate: "asc" } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
    getActivePromotionTierMap(),
  ]);
  return (
    <DiscoverPanel initialCity={initialCity} events={events.map((e) => ({ id: e.id, title: e.title, slug: e.slug, coverImageUrl: e.coverImageUrl, startDate: e.startDate.toISOString(), endDate: e.endDate.toISOString(), city: e.city, venue: e.venue, ticketType: e.ticketType, organizerName: e.organizer.name, categoryName: e.category?.name ?? "Event", categoryColor: e.category?.color ?? "#6C19F8", categorySlug: e.category?.slug ?? "event", promoTier: promoMap[e.id] ?? null }))} categories={categories.map((c) => ({ id: c.id, name: c.name, color: c.color, slug: c.slug }))} />
  );
}