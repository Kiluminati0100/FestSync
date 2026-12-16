"use client";
import { useState } from "react";
import Link from "next/link";
import { Calendar, Ticket, IndianRupee, TrendingUp, Plus, Edit3, Megaphone, Users, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatDateShort, formatINR, formatINRPlain } from "@/lib/format";

type RegRow = { id: string; quantity: number; amountPaidInr: number; platformFeeInr: number; paymentStatus: string; referenceCode: string; payoutMarked: boolean; createdAt: string; userName: string; userEmail: string; tierName: string };
type EventRow = { id: string; title: string; slug: string; status: string; ticketType: string; city: string; startDate: string; capacity: number; categoryName: string; categoryColor: string; registrationsCount: number; registrations: RegRow[] };

export function OrganizerDashboard({ user, stats, events }: { user: { id: string; name: string; email: string; city: string; college: string }; stats: { totalEvents: number; totalRegistrations: number; totalTickets: number; gross: number; fee: number; net: number }; events: EventRow[] }) {
  const [tab, setTab] = useState<string>("events");
  return (
    <div className="bg-background">
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Organiser dashboard</p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{user.name}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{user.college ? `${user.college} · ` : ""}{user.city || "India"}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline"><Link href="/dashboard/promote"><Megaphone className="size-4" />Promote an event</Link></Button>
              <Button asChild className="festsync-cta border-0"><Link href="/dashboard/events/new"><Plus className="size-4" />Post new event</Link></Button>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            <StatCard icon={Calendar} label="Events posted" value={String(stats.totalEvents)} />
            <StatCard icon={Users} label="Registrations" value={String(stats.totalRegistrations)} />
            <StatCard icon={Ticket} label="Tickets sold" value={String(stats.totalTickets)} />
            <StatCard icon={TrendingUp} label="Net receivable" value={formatINRPlain(stats.net)} accent />
          </div>
          <div className="mt-4 festsync-card grid grid-cols-3 divide-x divide-border">
            <RevenueCell label="Gross sales" value={formatINRPlain(stats.gross)} />
            <RevenueCell label="Platform fee" value={`− ${formatINRPlain(stats.fee)}`} negative />
            <RevenueCell label="Net receivable" value={formatINRPlain(stats.net)} positive />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="events">My events ({events.length})</TabsTrigger>
            <TabsTrigger value="registrations">Registrations ({stats.totalRegistrations})</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
          </TabsList>
          <TabsContent value="events" className="mt-6">
            {events.length === 0 ? (
              <div className="festsync-card flex flex-col items-center p-10 text-center">
                <h3 className="text-base font-bold">No events yet</h3>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">Post your first event — it takes about two minutes.</p>
                <Button asChild className="mt-4 festsync-cta border-0"><Link href="/dashboard/events/new"><Plus className="size-4" />Post new event</Link></Button>
              </div>
            ) : (
              <div className="festsync-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-secondary/40 text-left text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="px-4 py-3 font-semibold">Event</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">Date</th><th className="px-4 py-3 font-semibold">City</th><th className="px-4 py-3 font-semibold">Regs</th><th className="px-4 py-3 font-semibold">Capacity</th><th className="px-4 py-3"></th></tr></thead>
                    <tbody className="divide-y divide-border">
                      {events.map((e) => (
                        <tr key={e.id} className="hover:bg-accent/30">
                          <td className="px-4 py-3"><div className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ backgroundColor: e.categoryColor }} /><Link href={`/events/${e.slug}`} className="font-semibold hover:text-primary">{e.title}</Link></div><div className="mt-0.5 text-xs text-muted-foreground">{e.categoryName} · {e.ticketType === "FREE" ? "Free" : "Paid"}</div></td>
                          <td className="px-4 py-3"><StatusBadge status={e.status} /></td>
                          <td className="px-4 py-3 whitespace-nowrap">{formatDateShort(e.startDate)}</td>
                          <td className="px-4 py-3 whitespace-nowrap">{e.city}</td>
                          <td className="px-4 py-3">{e.registrationsCount}</td>
                          <td className="px-4 py-3">{e.capacity}</td>
                          <td className="px-4 py-3 text-right"><Button asChild variant="ghost" size="sm"><Link href={`/dashboard/events/${e.id}/edit`}><Edit3 className="size-3.5" />Edit</Link></Button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </TabsContent>
          <TabsContent value="registrations" className="mt-6">
            {events.length === 0 ? (<p className="text-sm text-muted-foreground">No registrations yet.</p>) : (
              <div className="space-y-6">
                {events.map((e) => (
                  <div key={e.id} className="festsync-card overflow-hidden">
                    <div className="border-b border-border p-4"><div className="flex items-center justify-between"><Link href={`/events/${e.slug}`} className="text-base font-bold hover:text-primary">{e.title}</Link><Badge variant="secondary">{e.registrationsCount} registrations</Badge></div></div>
                    {e.registrations.length === 0 ? (<div className="p-6 text-center text-sm text-muted-foreground">No registrations yet for this event.</div>) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-secondary/40 text-left text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="px-4 py-2.5 font-semibold">Attendee</th><th className="px-4 py-2.5 font-semibold">Tier</th><th className="px-4 py-2.5 font-semibold">Qty</th><th className="px-4 py-2.5 font-semibold">Ref code</th><th className="px-4 py-2.5 font-semibold">Payment</th><th className="px-4 py-2.5 font-semibold">Net</th><th className="px-4 py-2.5 font-semibold">Booked</th></tr></thead>
                          <tbody className="divide-y divide-border">
                            {e.registrations.map((r) => (
                              <tr key={r.id} className="hover:bg-accent/30">
                                <td className="px-4 py-2.5"><div className="font-medium">{r.userName}</div><div className="text-xs text-muted-foreground">{r.userEmail}</div></td>
                                <td className="px-4 py-2.5">{r.tierName}</td>
                                <td className="px-4 py-2.5">{r.quantity}</td>
                                <td className="px-4 py-2.5 font-mono text-xs">{r.referenceCode}</td>
                                <td className="px-4 py-2.5"><PaymentBadge status={r.paymentStatus} amount={r.amountPaidInr} /></td>
                                <td className="px-4 py-2.5 font-semibold">{formatINRPlain(r.amountPaidInr - r.platformFeeInr)}</td>
                                <td className="px-4 py-2.5 whitespace-nowrap text-xs text-muted-foreground">{formatDateShort(r.createdAt)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="revenue" className="mt-6">
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="festsync-card p-6"><div className="flex items-center gap-2 text-muted-foreground"><IndianRupee className="size-4" /><span className="text-xs font-semibold uppercase tracking-wider">Gross sales</span></div><div className="mt-2 text-3xl font-extrabold">{formatINRPlain(stats.gross)}</div><p className="mt-2 text-xs text-muted-foreground">Across {stats.totalRegistrations} confirmed registrations ({stats.totalTickets} tickets).</p></div>
              <div className="festsync-card p-6"><div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="size-4" /><span className="text-xs font-semibold uppercase tracking-wider">Platform fee deducted</span></div><div className="mt-2 text-3xl font-extrabold text-muted-foreground">− {formatINRPlain(stats.fee)}</div><p className="mt-2 text-xs text-muted-foreground">Default 4% on paid tickets. Negotiable for high-volume organisers.</p></div>
              <div className="festsync-card p-6 ring-1 ring-inset ring-primary/20"><div className="flex items-center gap-2 text-primary"><TrendingUp className="size-4" /><span className="text-xs font-semibold uppercase tracking-wider">Net receivable</span></div><div className="mt-2 text-3xl font-extrabold text-primary">{formatINRPlain(stats.net)}</div><p className="mt-2 text-xs text-muted-foreground">Visible to admin in the payout ledger. Marked as paid once settled.</p></div>
            </div>
            <div className="festsync-card mt-6 overflow-hidden">
              <div className="border-b border-border p-4"><h3 className="text-sm font-bold">Per-event breakdown</h3></div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-secondary/40 text-left text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="px-4 py-2.5 font-semibold">Event</th><th className="px-4 py-2.5 font-semibold">Regs</th><th className="px-4 py-2.5 font-semibold">Gross</th><th className="px-4 py-2.5 font-semibold">Fee</th><th className="px-4 py-2.5 font-semibold">Net</th></tr></thead>
                  <tbody className="divide-y divide-border">
                    {events.map((e) => {
                      const g = e.registrations.reduce((s, r) => s + r.amountPaidInr, 0);
                      const f = e.registrations.reduce((s, r) => s + r.platformFeeInr, 0);
                      return (<tr key={e.id} className="hover:bg-accent/30"><td className="px-4 py-2.5"><Link href={`/events/${e.slug}`} className="font-semibold hover:text-primary">{e.title}</Link></td><td className="px-4 py-2.5">{e.registrationsCount}</td><td className="px-4 py-2.5">{formatINRPlain(g)}</td><td className="px-4 py-2.5 text-muted-foreground">− {formatINRPlain(f)}</td><td className="px-4 py-2.5 font-semibold text-primary">{formatINRPlain(g - f)}</td></tr>);
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent }: { icon: any; label: string; value: string; accent?: boolean }) {
  return (<div className={`festsync-card p-4 ${accent ? "ring-1 ring-inset ring-primary/20" : ""}`}><div className={`flex items-center gap-2 ${accent ? "text-primary" : "text-muted-foreground"}`}><Icon className="size-4" /><span className="text-xs font-medium uppercase tracking-wider">{label}</span></div><div className={`mt-1 text-2xl font-extrabold ${accent ? "text-primary" : ""}`}>{value}</div></div>);
}

function RevenueCell({ label, value, positive, negative }: { label: string; value: string; positive?: boolean; negative?: boolean }) {
  return (<div className="p-4"><div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div><div className={`mt-1 text-lg font-extrabold ${positive ? "text-primary" : negative ? "text-muted-foreground" : ""}`}>{value}</div></div>);
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = { PENDING: { label: "Pending", className: "bg-amber-100 text-amber-800" }, APPROVED: { label: "Approved", className: "bg-emerald-100 text-emerald-800" }, FLAGGED: { label: "Flagged", className: "bg-rose-100 text-rose-800" }, CANCELLED: { label: "Cancelled", className: "bg-slate-200 text-slate-700" } };
  const s = map[status] ?? map.PENDING;
  return (<span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${s.className}`}>{s.label}</span>);
}

function PaymentBadge({ status, amount }: { status: string; amount: number }) {
  if (status === "FREE") return (<span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700"><CheckCircle2 className="size-3.5" />Free</span>);
  return (<span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700"><CheckCircle2 className="size-3.5" />{formatINRPlain(amount)}</span>);
}

void Clock;
void formatDate;
void formatINR;