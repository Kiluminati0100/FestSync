import Link from "next/link";
import { CalendarDays, Users, IndianRupee, Ticket, TrendingUp, Megaphone, ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";
import { db } from "@/lib/db";
import { getPlatformStats, getPlatformConfig } from "@/lib/queries";
import { FeeConfigForm } from "@/components/festsync/admin/fee-config-form";
import { formatDate, formatINRPlain, formatDateShort } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [stats, config, recentEvents, recentRegs, pendingCount] = await Promise.all([
    getPlatformStats(),
    getPlatformConfig(),
    db.event.findMany({ take: 6, orderBy: { createdAt: "desc" }, include: { organizer: true, category: true } }),
    db.registration.findMany({ take: 8, orderBy: { createdAt: "desc" }, include: { event: true, user: true, tier: true } }),
    db.event.count({ where: { status: "PENDING" } }),
  ]);

  const cards = [
    { icon: CalendarDays, label: "Total events", value: String(stats.totalEvents), sub: `${stats.approvedEvents} approved` },
    { icon: IndianRupee, label: "Total GMV", value: formatINRPlain(stats.gmv), sub: "gross ticket sales" },
    { icon: TrendingUp, label: "Fee revenue", value: formatINRPlain(stats.feeRevenue), sub: `@ ${config.feePercent}% + ₹${stats.promoRevenue} promos` },
    { icon: Users, label: "Active users", value: String(stats.totalUsers), sub: `${stats.organizers} orgs · ${stats.guests} guests` },
  ];

  const quickLinks = [
    { href: "/admin/events", label: "Review events", desc: `${pendingCount} pending approval`, icon: CalendarDays, accent: pendingCount > 0 },
    { href: "/admin/users", label: "Manage users", desc: `${stats.totalUsers} accounts`, icon: Users },
    { href: "/admin/promotions", label: "Promotion queue", desc: `${stats.activePromos} active slots`, icon: Megaphone },
    { href: "/admin/payouts", label: "Payout ledger", desc: "Mark organiser payouts", icon: IndianRupee },
  ];

  return (
    <div>
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Control center</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Platform overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">Full control of FestSync: users, events, fee config, promotions and payouts.</p>
      </header>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="festsync-card p-4">
            <div className="flex items-center gap-2 text-muted-foreground"><c.icon className="size-4" /><span className="text-xs font-medium uppercase tracking-wider">{c.label}</span></div>
            <div className="mt-1 text-2xl font-extrabold">{c.value}</div>
            <div className="text-xs text-muted-foreground">{c.sub}</div>
          </div>
        ))}
      </div>
      {pendingCount > 0 && (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertCircle className="size-5 text-amber-600" />
          <div className="flex-1"><div className="text-sm font-semibold text-amber-900">{pendingCount} event{pendingCount === 1 ? "" : "s"} awaiting approval</div><div className="text-xs text-amber-800">Review and approve or flag them in the events panel.</div></div>
          <Link href="/admin/events" className="rounded-md bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700">Review now</Link>
        </div>
      )}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <FeeConfigForm initialFee={config.feePercent} />
        <div className="festsync-card p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Quick links</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {quickLinks.map((q) => (
              <Link key={q.href} href={q.href} className={`flex items-center gap-3 rounded-xl border p-3 transition-colors hover:bg-accent/40 ${q.accent ? "border-amber-300 bg-amber-50/60" : "border-border"}`}>
                <span className="festsync-gradient flex size-9 items-center justify-center rounded-lg text-white"><q.icon className="size-4" /></span>
                <div className="flex-1"><div className="text-sm font-bold">{q.label}</div><div className="text-xs text-muted-foreground">{q.desc}</div></div>
                <ArrowRight className="size-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="festsync-card overflow-hidden">
          <div className="border-b border-border p-4"><h2 className="text-sm font-bold">Recently posted events</h2></div>
          <div className="divide-y divide-border">
            {recentEvents.length === 0 ? (<div className="p-6 text-sm text-muted-foreground">No events yet.</div>) : (
              recentEvents.map((e) => (
                <div key={e.id} className="flex items-center justify-between p-4">
                  <div className="min-w-0"><Link href={`/events/${e.slug}`} className="truncate text-sm font-semibold hover:text-primary">{e.title}</Link><div className="text-xs text-muted-foreground">by {e.organizer.name} · {e.category?.name} · {e.city}</div></div>
                  <div className="ml-3 flex flex-col items-end gap-1"><StatusPill status={e.status} /><span className="text-[10px] text-muted-foreground">{formatDateShort(e.createdAt)}</span></div>
                </div>
              ))
            )}
          </div>
        </div>
        <div className="festsync-card overflow-hidden">
          <div className="border-b border-border p-4"><h2 className="text-sm font-bold">Recent registrations</h2></div>
          <div className="divide-y divide-border">
            {recentRegs.length === 0 ? (<div className="p-6 text-sm text-muted-foreground">No registrations yet.</div>) : (
              recentRegs.map((r) => (
                <div key={r.id} className="flex items-center justify-between p-4">
                  <div className="min-w-0"><div className="truncate text-sm font-semibold">{r.user.name}<span className="ml-2 text-xs font-normal text-muted-foreground">booked {r.quantity} × {r.tier.name}</span></div><Link href={`/events/${r.event.slug}`} className="truncate text-xs text-muted-foreground hover:text-primary">{r.event.title}</Link></div>
                  <div className="ml-3 text-right"><div className="text-sm font-bold">{r.paymentStatus === "FREE" ? "Free" : formatINRPlain(r.amountPaidInr)}</div><div className="font-mono text-[10px] text-muted-foreground">{r.referenceCode}</div></div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-3.5" />Admin actions are logged to the platform. Use with care.</div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-800",
    APPROVED: "bg-emerald-100 text-emerald-800",
    FLAGGED: "bg-rose-100 text-rose-800",
    CANCELLED: "bg-slate-200 text-slate-700",
  };
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${map[status] ?? map.PENDING}`}>{status.toLowerCase()}</span>;
}

void Ticket;
void formatDate;