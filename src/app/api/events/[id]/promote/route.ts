import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { PROMOTION_TIERS } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    if (user.role !== "ORGANIZER" && user.role !== "ADMIN") return NextResponse.json({ error: "Only organisers can buy promotions." }, { status: 403 });
    const event = await db.event.findUnique({ where: { id } });
    if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
    if (event.organizerId !== user.id && user.role !== "ADMIN") return NextResponse.json({ error: "You can only promote your own events." }, { status: 403 });
    const body = await req.json();
    const tierId: string = String(body.tier || "").toUpperCase();
    const tier = PROMOTION_TIERS.find((t) => t.id === tierId);
    if (!tier) return NextResponse.json({ error: "Invalid promotion tier." }, { status: 400 });
    const now = new Date();
    const startAt = now;
    const endAt = new Date(now); endAt.setDate(endAt.getDate() + tier.durationDays);
    const promo = await db.promotion.create({ data: { eventId: event.id, buyerId: user.id, tier: tier.id, amountPaidInr: tier.priceInr, startAt, endAt, status: "ACTIVE" } });
    return NextResponse.json({ ok: true, promotionId: promo.id, tier: tier.id, tierName: tier.name, amountPaidInr: tier.priceInr, startAt, endAt });
  } catch (e: any) { return NextResponse.json({ error: e?.message ?? "Server error" }, { status: 500 }); }
}