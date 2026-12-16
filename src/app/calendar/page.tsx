import { db } from "@/lib/db";
import { CalendarView } from "@/components/festsync/calendar-view";
import { ALL_CITIES } from "@/lib/cities";

export const dynamic = "force-dynamic";

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ city?: string }> }) {
  const sp = await searchParams;
  const initialCity = sp.city && ALL_CITIES.includes(sp.city) ? sp.city : "ALL";
  const now = new Date();
  const start = new Date(now); start.setDate(now.getDate() - 7);
  const end = new Date(now); end.setDate(now.getDate() + 60);
  const [events, categories] = await Promise.all([
    db.event.findMany({ where: { status: "APPROVED", startDate: { gte: start, lte: end } }, include: { category: true }, orderBy: { startDate: "asc" } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  const cities = Array.from(new Set(events.map((e) => e.city))).sort();
  return (
    <div className="bg-background">
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0" aria-hidden><div className="neon-orb neon-orb-1 size-72 left-[-2rem] top-[-2rem]" /><div className="neon-orb neon-orb-2 size-72 right-[-2rem] bottom-[-3rem]" /></div>
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">FestSync calendar</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl"><span className="neon-text-gradient">Every campus event</span>, one clean view</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">Browse the month ahead. Click any day to see what is happening, filter by category or city, and tap an event to register.</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <CalendarView events={events.map((e) => ({ id: e.id, title: e.title, slug: e.slug, startDate: e.startDate.toISOString(), endDate: e.endDate.toISOString(), city: e.city, venue: e.venue, ticketType: e.ticketType, category: e.category ? { id: e.category.id, name: e.category.name, color: e.category.color, slug: e.category.slug } : null }))} categories={categories.map((c) => ({ id: c.id, name: c.name, color: c.color, slug: c.slug }))} cities={cities.length ? cities : ALL_CITIES} initialCity={initialCity} />
      </section>
    </div>
  );
}