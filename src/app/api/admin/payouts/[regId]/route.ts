import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function PATCH(_req: Request, { params }: { params: Promise<{ regId: string }> }) {
  try {
    const { regId } = await params;
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    if (user.role !== "ADMIN") return NextResponse.json({ error: "Only admin can mark payouts." }, { status: 403 });
    const reg = await db.registration.findUnique({ where: { id: regId } });
    if (!reg) return NextResponse.json({ error: "Registration not found" }, { status: 404 });
    const updated = await db.registration.update({ where: { id: regId }, data: { payoutMarked: !reg.payoutMarked } });
    return NextResponse.json({ ok: true, payoutMarked: updated.payoutMarked });
  } catch (e: any) { return NextResponse.json({ error: e?.message ?? "Server error" }, { status: 500 }); }
}