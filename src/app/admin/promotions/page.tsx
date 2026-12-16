import { db } from "@/lib/db";
import { AdminPromotionsTable } from "@/components/festsync/admin/promotions-table";
import { formatINRPlain } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminPromotionsPage() {
  const promos = await db.promotion.findMany({ orderBy: { createdAt: "desc" }, include: { event: true, buyer: true } });
  const activeRevenue = promos.filter((p) => p.status === "ACTIVE").reduce((s, p) => s + p.amountPaidInr, 0);
  const totalRevenue = promos.reduce((s, p) => s + p.amountPaidInr, 0);
  const activeCount = promos.filter((p) => p.status === "ACTIVE").length;
  return (
    <div>
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Admin</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Promotions</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage paid promotion slots and the queue across all events.</p>
      </header>
      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="festsync-card p-4"><div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Active slots</div><div className="mt-1 text-2xl font-extrabold">{activeCount}</div></div>
        <div className="festsync-card p-4"><div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Active revenue</div><div className="mt-1 text-2xl font-extrabold text-primary">{formatINRPlain(activeRevenue)}</div></div>
        <div className="festsync-card p-4"><div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Lifetime revenue</div><div className="mt-1 text-2xl font-extrabold">{formatINRPlain(totalRevenue)}</div></div>
      </div>
      <AdminPromotionsTable promos={promos.map((p) => ({ id: p.id, tier: p.tier, amountPaidInr: p.amountPaidInr, status: p.status, startAt: p.startAt.toISOString(), endAt: p.endAt.toISOString(), eventTitle: p.event.title, eventSlug: p.event.slug, buyerName: p.buyer?.name ?? null }))} />
    </div>
  );
}