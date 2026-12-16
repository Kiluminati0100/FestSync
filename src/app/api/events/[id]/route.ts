import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { slugify } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    const event = await db.event.findUnique({ where: { id }, include: { tiers: true } });
    if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
    const isOwner = event.organizerId === user.id;
    if (user.role !== "ADMIN" && !isOwner) return NextResponse.json({ error: "Not authorised" }, { status: 403 });
    const body = await req.json();
    const data: any = {};
    for (const k of ["title", "description", "coverImageUrl", "categoryId", "venue", "city", "capacity", "minTickets", "maxTickets", "roadmap", "prospectus", "prizes", "committee", "sponsors", "faq", "contactEmail", "contactPhone", "contactInstagram"]) { if (body[k] !== undefined) data[k] = body[k] || null; }
    if (body.startDate) data.startDate = new Date(body.startDate);
    if (body.endDate) data.endDate = new Date(body.endDate);
    if (body.ticketType) data.ticketType = body.ticketType === "PAID" ? "PAID" : "FREE";
    if (body.title) { const baseSlug = slugify(body.title); if (event.slug !== baseSlug) { let slug = baseSlug; let n = 1; while (await db.event.findFirst({ where: { slug, NOT: { id } } })) { slug = `${baseSlug}-${n++}`; } data.slug = slug; } }
    if (user.role !== "ADMIN" && (data.title || data.startDate)) data.status = "PENDING";
    let updatedTiers;
    if (Array.isArray(body.tiers)) { await db.ticketTier.deleteMany({ where: { eventId: id } }); updatedTiers = await db.$transaction(body.tiers.map((t: any) => db.ticketTier.create({ data: { eventId: id, name: t.name || "General", priceInr: Number(t.priceInr) || 0, capacity: Number(t.capacity) || data.capacity || event.capacity } }))); }
    const updated = await db.event.update({ where: { id }, data, include: { tiers: true } });
    return NextResponse.json({ ok: true, event: updated, tiers: updatedTiers ?? updated.tiers });
  } catch (e: any) { return NextResponse.json({ error: e?.message ?? "Server error" }, { status: 500 }); }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    if (user.role !== "ADMIN") return NextResponse.json({ error: "Only admin can hard-delete events." }, { status: 403 });
    await db.event.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e: any) { return NextResponse.json({ error: e?.message ?? "Server error" }, { status: 500 }); }
}