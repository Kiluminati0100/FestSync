"use client";
import { useState } from "react";
import Link from "next/link";
import { Ticket, CalendarHeart, MapPin, Clock, Search, ArrowRight, Sparkles, CheckCircle2, CircleSlash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatTime, formatINR, formatINRPlain, isPast } from "@/lib/format";

type Reg = { id: string; referenceCode: string; quantity: number; amountPaidInr: number; paymentStatus: string; tierName: string; event: { id: string; title: string; slug: string; coverImageUrl: string; city: string; venue: string; startDate: string; endDate: string; categoryName: string; categoryColor: string } };
type Suggested = { id: string; title: string; slug: string; coverImageUrl: string; city: string; startDate: string; ticketType: string; categoryName: string; categoryColor: string };

export function GuestDashboard({ user, upcomingRegs, pastRegs, suggested }: { user: { id: string; name: string; email: string; city: string; college: string }; upcomingRegs: Reg[]; pastRegs: Reg[]; suggested: Suggested[] }) {
  const [tab, setTab] = useState<string>("upcoming");
  return (
    <div className="bg-background">
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Guest dashboard</p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Hi {user.name.split(" ")[0]}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{user.college ? `${user.college} · ` : ""}{user.city || "India"}</p>
            </div>
            <Button asChild className="festsync-cta border-0"><Link href="/calendar"><Search className="size-4" />Discover events</Link></Button>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming ({upcomingRegs.length})</TabsTrigger>
            <TabsTrigger value="past">Past ({pastRegs.length})</TabsTrigger>
            <TabsTrigger value="discover">Discover</TabsTrigger>
          </TabsList>
          <TabsContent value="upcoming" className="mt-6">
            {upcomingRegs.length === 0 ? (
              <EmptyState icon={Ticket} title="No upcoming tickets" body="Find an event on the calendar and grab your spot — it shows up here." cta={{ href: "/calendar", label: "Browse calendar" }} />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {upcomingRegs.map((r) => (<TicketCard key={r.id} reg={r} />))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="past" className="mt-6">
            {pastRegs.length === 0 ? (
              <EmptyState icon={CircleSlash} title="No past tickets yet" body="Events you have attended will appear here once they end." />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pastRegs.map((r) => (<TicketCard key={r.id} reg={r} past />))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="discover" className="mt-6">
            <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground"><Sparkles className="size-4 text-primary" />Suggested for you — happening soon across India.</div>
            {suggested.length === 0 ? (
              <EmptyState icon={Search} title="Nothing new to suggest" body="Check back later or browse the full calendar." cta={{ href: "/calendar", label: "Open calendar" }} />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {suggested.map((e) => (
                  <Link key={e.id} href={`/events/${e.slug}`} className="festsync-card group block overflow-hidden transition-transform hover:-translate-y-0.5">
                    <div className="aspect-[16/9] overflow-hidden"><img src={e.coverImageUrl} alt={e.title} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" /></div>
                    <div className="p-4">
                      <div className="flex items-center gap-2"><span className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white" style={{ backgroundColor: e.categoryColor }}>{e.categoryName}</span><span className="text-xs text-muted-foreground">{formatDate(e.startDate)}</span></div>
                      <div className="mt-1.5 line-clamp-2 text-sm font-bold">{e.title}</div>
                      <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3" />{e.city}</div>
                      <div className="mt-3 text-xs font-semibold text-primary">{e.ticketType === "FREE" ? "Free entry" : "Paid tickets"} →</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}

function TicketCard({ reg, past }: { reg: Reg; past?: boolean }) {
  return (
    <div className="festsync-card overflow-hidden">
      <div className="relative aspect-[16/9] overflow-hidden">
        <img src={reg.event.coverImageUrl} alt={reg.event.title} className={`size-full object-cover ${past ? "grayscale-[30%]" : ""}`} loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute left-3 top-3"><span className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white shadow" style={{ backgroundColor: reg.event.categoryColor }}>{reg.event.categoryName}</span></div>
        {past && (<div className="absolute right-3 top-3"><Badge variant="secondary" className="bg-white/15 text-white">Past</Badge></div>)}
        <div className="absolute bottom-3 left-3 right-3"><Link href={`/events/${reg.event.slug}`} className="line-clamp-1 text-base font-bold text-white hover:underline">{reg.event.title}</Link><div className="mt-0.5 flex items-center gap-2 text-xs text-indigo-100"><Clock className="size-3" />{formatDate(reg.event.startDate)} · {formatTime(reg.event.startDate)}</div></div>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div><div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Reference</div><div className="font-mono text-sm font-bold tracking-wider text-primary">{reg.referenceCode}</div></div>
          <div className="text-right"><div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Tier</div><div className="text-sm font-bold">{reg.tierName}</div></div>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
          <div className="text-xs text-muted-foreground">{reg.quantity} {reg.quantity === 1 ? "ticket" : "tickets"} · <span className="inline-flex items-center gap-1">{reg.paymentStatus === "FREE" ? (<><CheckCircle2 className="size-3.5 text-emerald-600" />Free</>) : (<><CheckCircle2 className="size-3.5 text-emerald-600" />Paid {formatINRPlain(reg.amountPaidInr)}</>)}</span></div>
          <Button asChild variant="ghost" size="sm"><Link href={`/events/${reg.event.slug}`}>View event<ArrowRight className="size-3.5" /></Link></Button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, body, cta }: { icon: any; title: string; body: string; cta?: { href: string; label: string } }) {
  return (
    <div className="festsync-card flex flex-col items-center justify-center p-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-muted-foreground"><Icon className="size-6" /></span>
      <h3 className="mt-3 text-base font-bold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>
      {cta && (<Button asChild className="mt-4 festsync-cta border-0" size="sm"><Link href={cta.href}>{cta.label}</Link></Button>)}
    </div>
  );
}

void isPast;
void formatINR;
void CalendarHeart;
void Ticket;