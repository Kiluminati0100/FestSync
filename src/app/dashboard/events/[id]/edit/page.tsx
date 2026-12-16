import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { EventForm } from "@/components/festsync/event-form";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const me = session?.user?.email ? await db.user.findUnique({ where: { email: session.user.email } }) : null;
  if (!me) notFound();
  const [event, categories] = await Promise.all([
    db.event.findUnique({ where: { id }, include: { tiers: true } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!event) notFound();
  if (event.organizerId !== me.id && me.role !== "ADMIN") notFound();
  return (
    <EventForm mode="edit" categories={categories} initialEvent={{ id: event.id, title: event.title, description: event.description, coverImageUrl: event.coverImageUrl, categoryId: event.categoryId, startDate: event.startDate.toISOString(), endDate: event.endDate.toISOString(), venue: event.venue, city: event.city, capacity: event.capacity, ticketType: event.ticketType, minTickets: event.minTickets, maxTickets: event.maxTickets, tiers: event.tiers.map((t) => ({ id: t.id, name: t.name, priceInr: t.priceInr, capacity: t.capacity })), roadmap: event.roadmap, prospectus: event.prospectus, prizes: event.prizes, committee: event.committee, sponsors: event.sponsors, faq: event.faq, contactEmail: event.contactEmail, contactPhone: event.contactPhone, contactInstagram: event.contactInstagram }} />
  );
}