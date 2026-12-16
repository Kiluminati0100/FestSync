import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    if (user.role !== "ADMIN") return NextResponse.json({ error: "Only admin can manage users." }, { status: 403 });
    const target = await db.user.findUnique({ where: { id } });
    if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (target.role === "ADMIN" && target.id !== user.id) return NextResponse.json({ error: "Cannot modify other admins." }, { status: 400 });
    const body = await req.json();
    const data: any = {};
    if (typeof body.banned === "boolean") data.banned = body.banned;
    if (body.role && ["GUEST", "ORGANIZER"].includes(body.role) && target.role !== "ADMIN") data.role = body.role;
    if (body.city) data.city = body.city;
    const updated = await db.user.update({ where: { id }, data });
    return NextResponse.json({ ok: true, user: { id: updated.id, banned: updated.banned, role: updated.role } });
  } catch (e: any) { return NextResponse.json({ error: e?.message ?? "Server error" }, { status: 500 }); }
}