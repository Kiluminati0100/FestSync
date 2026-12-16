import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    if (user.role !== "ADMIN") return NextResponse.json({ error: "Only admin can change platform fee." }, { status: 403 });
    const body = await req.json();
    let fee = Number(body.feePercent);
    if (!Number.isFinite(fee)) return NextResponse.json({ error: "feePercent must be a number" }, { status: 400 });
    if (fee < 3) fee = 3;
    if (fee > 5) fee = 5;
    fee = Math.round(fee * 10) / 10;
    const cfg = await db.platformConfig.upsert({ where: { id: "singleton" }, update: { feePercent: fee }, create: { id: "singleton", feePercent: fee } });
    return NextResponse.json({ ok: true, feePercent: cfg.feePercent });
  } catch (e: any) { return NextResponse.json({ error: e?.message ?? "Server error" }, { status: 500 }); }
}