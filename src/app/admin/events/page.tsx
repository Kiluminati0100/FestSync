import { db } from "@/lib/db";
import { AdminEventsTable } from "@/components/festsync/admin/events-table";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const events = await db.event.findMany({ orderBy: { createdAt: "desc" }, include: { organizer: true, category: true } });
  return (
    <div>
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Admin</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Events</h1>
        <p className="mt-1 text-sm text-muted-foreground">Approve, flag, cancel or delete any event on the platform.</p>
      </header>
      <AdminEventsTable events={events.map((e) => ({ id: e.id, title: e.title, slug: e.slug, status: e.status, city: e.city, startDate: e.startDate.toISOString(), createdAt: e.createdAt.toISOString(), organizerName: e.organizer.name, organizerEmail: e.organizer.email, categoryName: e.category?.name ?? "Event" }))} />
    </div>
  );
}