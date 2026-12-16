import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PromotePanel } from "@/components/festsync/dashboard/promote-panel";

export const dynamic = "force-dynamic";

export default async function PromotePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login?callbackUrl=/dashboard/promote");
  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (!user || user.banned) redirect("/login");
  if (user.role === "ADMIN") redirect("/admin");
  if (user.role !== "ORGANIZER") redirect("/dashboard");
  const [events, activePromos] = await Promise.all([
    db.event.findMany({ where: { organizerId: user.id }, include: { category: true }, orderBy: { startDate: "asc" } }),
    db.promotion.findMany({ where: { status: "ACTIVE", buyerId: user.id }, include: { event: true }, orderBy: { createdAt: "desc" } }),
  ]);
  return (
    <PromotePanel events={events.map((e) => ({ id: e.id, title: e.title, slug: e.slug, status: e.status, startDate: e.startDate.toISOString(), categoryName: e.category?.name ?? "Event" }))} activePromos={activePromos.map((p) => ({ id: p.id, tier: p.tier, amountPaidInr: p.amountPaidInr, startAt: p.startAt.toISOString(), endAt: p.endAt.toISOString(), eventTitle: p.event.title, eventId: p.eventId }))} />
  );
}