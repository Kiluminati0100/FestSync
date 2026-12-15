import { db } from "@/lib/db";
import { PROMOTION_TIER_ORDER } from "@/lib/format";

export async function getFeaturedEvents(limit = 6) {
  const now = new Date();
  const promos = await db.promotion.findMany({
    where: { status: "ACTIVE", startAt: { lte: now }, endAt: { gte: now } },
    include: { event: { include: { category: true, organizer: true, tiers: true } } },
    take: limit * 2,
  });
  return promos.filter((p) => p.event.status === "APPROVED").sort((a, b) => (PROMOTION_TIER_ORDER[a.tier] ?? 9) - (PROMOTION_TIER_ORDER[b.tier] ?? 9)).slice(0, limit);
}

export async function getActivePromotionTierMap(): Promise<Record<string, string>> {
  const now = new Date();
  const promos = await db.promotion.findMany({ where: { status: "ACTIVE", startAt: { lte: now }, endAt: { gte: now } }, select: { eventId: true, tier: true } });
  const map: Record<string, string> = {};
  for (const p of promos) {
    const cur = map[p.eventId];
    if (!cur || (PROMOTION_TIER_ORDER[p.tier] ?? 9) < (PROMOTION_TIER_ORDER[cur] ?? 9)) map[p.eventId] = p.tier;
  }
  return map;
}

export async function getUpcomingEvents(limit = 9) {
  const now = new Date();
  return db.event.findMany({ where: { status: "APPROVED", startDate: { gte: now } }, include: { category: true, organizer: true, tiers: true }, orderBy: { startDate: "asc" }, take: limit });
}

export async function getCalendarEvents(start: Date, end: Date) {
  return db.event.findMany({ where: { status: "APPROVED", startDate: { gte: start, lte: end } }, include: { category: true }, orderBy: { startDate: "asc" } });
}

export async function getEventBySlug(slug: string) {
  return db.event.findUnique({ where: { slug }, include: { category: true, organizer: true, tiers: true, registrations: { where: { status: "CONFIRMED" } }, promotions: { where: { status: "ACTIVE" } } } });
}

export async function getEventById(id: string) {
  return db.event.findUnique({ where: { id }, include: { category: true, organizer: true, tiers: true, registrations: { include: { user: true, tier: true } }, promotions: true } });
}

export async function getPlatformConfig() {
  const cfg = await db.platformConfig.findUnique({ where: { id: "singleton" } });
  if (!cfg) return await db.platformConfig.create({ data: { id: "singleton", feePercent: 4.0 } });
  return cfg;
}

export async function getPlatformStats() {
  const [totalEvents, approvedEvents, totalUsers, organizers, guests, allRegs, paidRegs, activePromos] = await Promise.all([
    db.event.count(), db.event.count({ where: { status: "APPROVED" } }), db.user.count(),
    db.user.count({ where: { role: "ORGANIZER" } }), db.user.count({ where: { role: "GUEST" } }),
    db.registration.findMany({ where: { status: "CONFIRMED" } }),
    db.registration.findMany({ where: { status: "CONFIRMED", paymentStatus: "PAID" } }),
    db.promotion.count({ where: { status: "ACTIVE" } }),
  ]);
  const gmv = allRegs.reduce((s, r) => s + r.amountPaidInr, 0);
  const feeRevenue = allRegs.reduce((s, r) => s + r.platformFeeInr, 0);
  const promoRevenue = (await db.promotion.findMany({ where: { status: "ACTIVE" } })).reduce((s, p) => s + p.amountPaidInr, 0);
  return { totalEvents, approvedEvents, totalUsers, organizers, guests, gmv, feeRevenue, promoRevenue, activePromos, totalRegs: allRegs.length, paidRegs: paidRegs.length };
}

export async function getLiveStats() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const [eventsLive, registrationsThisMonth, organizersOnboarded, cityRows] = await Promise.all([
    db.event.count({ where: { status: "APPROVED" } }),
    db.registration.count({ where: { status: "CONFIRMED", createdAt: { gte: monthStart } } }),
    db.user.count({ where: { role: "ORGANIZER" } }),
    db.event.findMany({ where: { status: "APPROVED" }, select: { city: true }, distinct: ["city"] }),
  ]);
  return { eventsLive, registrationsThisMonth, organizersOnboarded, citiesCovered: cityRows.length };
}