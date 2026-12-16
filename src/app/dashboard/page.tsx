import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { GuestDashboard } from "@/components/festsync/dashboard/guest-dashboard";
import { OrganizerDashboard } from "@/components/festsync/dashboard/organizer-dashboard";
import { getUpcomingEvents } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login?callbackUrl=/dashboard");
  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (!user) redirect("/login?callbackUrl=/dashboard");
  if (user.role === "ADMIN") redirect("/admin");

  if (user.role === "GUEST") {
    const now = new Date();
    const [upcomingRegs, pastRegs, suggested] = await Promise.all([
      db.registration.findMany({ where: { userId: user.id, status: "CONFIRMED", event: { endDate: { gte: now } } }, include: { event: { include: { category: true } }, tier: true }, orderBy: { event: { startDate: "asc" } } }),
      db.registration.findMany({ where: { userId: user.id, status: "CONFIRMED", event: { endDate: { lt: now } } }, include: { event: { include: { category: true } }, tier: true }, orderBy: { event: { startDate: "desc" } } }),
      getUpcomingEvents(6),
    ]);
    const suggestedFiltered = suggested.filter((e) => !upcomingRegs.some((r) => r.eventId === e.id));
    return (
      <GuestDashboard user={{ id: user.id, name: user.name, email: user.email, city: user.city ?? "", college: user.college ?? "" }}
        upcomingRegs={upcomingRegs.map((r) => ({ id: r.id, referenceCode: r.referenceCode, quantity: r.quantity, amountPaidInr: r.amountPaidInr, paymentStatus: r.paymentStatus, tierName: r.tier.name, event: { id: r.event.id, title: r.event.title, slug: r.event.slug, coverImageUrl: r.event.coverImageUrl, city: r.event.city, venue: r.event.venue, startDate: r.event.startDate.toISOString(), endDate: r.event.endDate.toISOString(), categoryName: r.event.category?.name ?? "Event", categoryColor: r.event.category?.color ?? "#6C19F8" } }))}
        pastRegs={pastRegs.map((r) => ({ id: r.id, referenceCode: r.referenceCode, quantity: r.quantity, amountPaidInr: r.amountPaidInr, paymentStatus: r.paymentStatus, tierName: r.tier.name, event: { id: r.event.id, title: r.event.title, slug: r.event.slug, coverImageUrl: r.event.coverImageUrl, city: r.event.city, venue: r.event.venue, startDate: r.event.startDate.toISOString(), endDate: r.event.endDate.toISOString(), categoryName: r.event.category?.name ?? "Event", categoryColor: r.event.category?.color ?? "#6C19F8" } }))}
        suggested={suggestedFiltered.map((e) => ({ id: e.id, title: e.title, slug: e.slug, coverImageUrl: e.coverImageUrl, city: e.city, startDate: e.startDate.toISOString(), ticketType: e.ticketType, categoryName: e.category?.name ?? "Event", categoryColor: e.category?.color ?? "#6C19F8" }))}
      />
    );
  }

  const now = new Date();
  const events = await db.event.findMany({ where: { organizerId: user.id }, include: { category: true, tiers: true, registrations: { where: { status: "CONFIRMED" }, include: { user: true, tier: true } } }, orderBy: { startDate: "desc" } });
  const allRegs = events.flatMap((e) => e.registrations.map((r) => ({ ...r, eventTitle: e.title, eventId: e.id })));
  const gross = allRegs.reduce((s, r) => s + r.amountPaidInr, 0);
  const fee = allRegs.reduce((s, r) => s + r.platformFeeInr, 0);
  const net = gross - fee;
  const totalTickets = allRegs.reduce((s, r) => s + r.quantity, 0);

  return (
    <OrganizerDashboard user={{ id: user.id, name: user.name, email: user.email, city: user.city ?? "", college: user.college ?? "" }}
      stats={{ totalEvents: events.length, totalRegistrations: allRegs.length, totalTickets, gross, fee, net }}
      events={events.map((e) => ({ id: e.id, title: e.title, slug: e.slug, status: e.status, ticketType: e.ticketType, city: e.city, startDate: e.startDate.toISOString(), capacity: e.capacity, categoryName: e.category?.name ?? "Event", categoryColor: e.category?.color ?? "#6C19F8", registrationsCount: e.registrations.length, registrations: e.registrations.map((r) => ({ id: r.id, quantity: r.quantity, amountPaidInr: r.amountPaidInr, platformFeeInr: r.platformFeeInr, paymentStatus: r.paymentStatus, referenceCode: r.referenceCode, payoutMarked: r.payoutMarked, createdAt: r.createdAt.toISOString(), userName: r.user.name, userEmail: r.user.email, tierName: r.tier.name })) }))}
    />
  );
}