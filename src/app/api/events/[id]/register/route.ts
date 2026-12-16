import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { getPlatformConfig } from "@/lib/queries";
import { genReferenceCode } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Please log in to register." }, { status: 401 });
    if (user.role === "ADMIN") return NextResponse.json({ error: "Admins cannot register for events." }, { status: 403 });
    const event = await db.event.findUnique({ where: { id }, include: { tiers: true, registrations: { where: { status: "CONFIRMED" } } } });
    if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
    if (event.status !== "APPROVED") return NextResponse.json({ error: "This event is not open for registration." }, { status: 400 });
    if (new Date(event.endDate) < new Date()) return NextResponse.json({ error: "This event has already ended." }, { status: 400 });
    const body = await req.json();
    const tierId: string = body.tierId;
    const quantity: number = Number(body.quantity);
    if (!tierId || !quantity || quantity < 1) return NextResponse.json({ error: "Tier and quantity are required." }, { status: 400 });
    if (quantity < event.minTickets || quantity > event.maxTickets) return NextResponse.json({ error: `You can book between ${event.minTickets} and ${event.maxTickets} tickets.` }, { status: 400 });
    const tier = event.tiers.find((t) => t.id === tierId);
    if (!tier) return NextResponse.json({ error: "Invalid tier." }, { status: 400 });
    const sold = event.registrations.filter((r) => r.tierId === tierId).reduce((s, r) => s + r.quantity, 0);
    const left = tier.capacity - sold;
    if (quantity > left) return NextResponse.json({ error: `Only ${left} tickets left in ${tier.name}.` }, { status: 400 });
    const config = await getPlatformConfig();
    const subtotal = tier.priceInr * quantity;
    const fee = Math.round((subtotal * config.feePercent) / 100);
    const paymentStatus = subtotal === 0 ? "FREE" : "PAID";
    const referenceCode = genReferenceCode();
    const registration = await db.registration.create({ data: { eventId: event.id, userId: user.id, tierId: tier.id, quantity, status: "CONFIRMED", amountPaidInr: subtotal, platformFeeInr: fee, paymentStatus, referenceCode } });
    await db.ticketTier.update({ where: { id: tier.id }, data: { sold: { increment: quantity } } });
    return NextResponse.json({ ok: true, registrationId: registration.id, referenceCode, amountPaidInr: subtotal, platformFeeInr: fee, subtotal, tierName: tier.name, quantity, paymentStatus });
  } catch (e: any) { return NextResponse.json({ error: e?.message ?? "Server error" }, { status: 500 }); }
}