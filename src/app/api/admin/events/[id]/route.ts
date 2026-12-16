import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";
const VALID = new Set(["PENDING", "APPROVED", "FLAGGED", "CANCELLED"]);

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    if (user.role !== "ADMIN") return NextResponse.json({ error: "Only admin can change event status." }, { status: 403 });
    const body = await req.json();
    const status = String(body.status || "").toUpperCase();
    if (!VALID.has(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    const updated = await db.event.update({ where: { id }, data: { status } });
    return NextResponse.json({ ok: true, status: updated.status });
  } catch (e: any) { return NextResponse.json({ error: e?.message ?? "Server error" }, { status: 500 }); }
}