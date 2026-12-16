import { db } from "@/lib/db";
import { AdminPayoutsTable } from "@/components/festsync/admin/payouts-table";

export const dynamic = "force-dynamic";

export default async function AdminPayoutsPage() {
  const rows = await db.registration.findMany({ where: { status: "CONFIRMED", paymentStatus: "PAID" }, orderBy: { createdAt: "desc" }, include: { event: { include: { organizer: true } }, user: true, tier: true } });
  return (
    <div>
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Admin</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Payout ledger</h1>
        <p className="mt-1 text-sm text-muted-foreground">Every paid registration, with gross, fee, net and payout status.</p>
      </header>
      <AdminPayoutsTable rows={rows.map((r) => ({ id: r.id, referenceCode: r.referenceCode, quantity: r.quantity, amountPaidInr: r.amountPaidInr, platformFeeInr: r.platformFeeInr, paymentStatus: r.paymentStatus, payoutMarked: r.payoutMarked, createdAt: r.createdAt.toISOString(), eventTitle: r.event.title, eventSlug: r.event.slug, organizerName: r.event.organizer.name, organizerEmail: r.event.organizer.email, attendeeName: r.user.name }))} />
    </div>
  );
}