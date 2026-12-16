import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { slugify } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    if (user.role !== "ORGANIZER" && user.role !== "ADMIN") return NextResponse.json({ error: "Only organisers can create events." }, { status: 403 });
    const body = await req.json();
    const { title, description, coverImageUrl, categoryId, startDate, endDate, venue, city, capacity, ticketType, minTickets, maxTickets, tiers, roadmap, prospectus, prizes, committee, sponsors, faq, contactEmail, contactPhone, contactInstagram } = body;
    if (!title || !description || !categoryId || !startDate || !endDate || !venue || !city) return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    if (!Array.isArray(tiers) || tiers.length === 0) return NextResponse.json({ error: "At least one ticket tier is required." }, { status: 400 });
    if (new Date(endDate) < new Date(startDate)) return NextResponse.json({ error: "End date must be after start date." }, { status: 400 });
    const baseSlug = slugify(title);
    let slug = baseSlug;
    let n = 1;
    while (await db.event.findUnique({ where: { slug } })) { slug = `${baseSlug}-${n++}`; }
    const event = await db.event.create({
      data: { title, slug, description, coverImageUrl: coverImageUrl || "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=70", categoryId, organizerId: user.id, startDate: new Date(startDate), endDate: new Date(endDate), venue, city, capacity: Number(capacity) || 100, ticketType: ticketType === "PAID" ? "PAID" : "FREE", minTickets: Number(minTickets) || 1, maxTickets: Number(maxTickets) || 5, status: "PENDING", tiers: { create: tiers.map((t: any) => ({ name: t.name || "General", priceInr: Number(t.priceInr) || 0, capacity: Number(t.capacity) || Number(capacity) || 100 })) }, roadmap: roadmap || null, prospectus: prospectus || null, prizes: prizes || null, committee: committee || null, sponsors: sponsors || null, faq: faq || null, contactEmail: contactEmail || null, contactPhone: contactPhone || null, contactInstagram: contactInstagram || null },
      include: { tiers: true },
    });
    return NextResponse.json({ ok: true, event });
  } catch (e: any) { return NextResponse.json({ error: e?.message ?? "Server error" }, { status: 500 }); }
}