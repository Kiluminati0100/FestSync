import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { Calendar, Clock, MapPin, Users, Tag, ShieldCheck, Sparkles, ArrowLeft, Building2, Trophy, Users2, Award, HelpCircle, Mail, Phone, Instagram, Route, Printer } from "lucide-react";
import { db } from "@/lib/db";
import { RegisterPanel } from "@/components/festsync/register-panel";
import { PrintProspectus } from "@/components/festsync/print-prospectus";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { formatDate, formatTime, formatINR, formatINRPlain } from "@/lib/format";
import { getPlatformConfig } from "@/lib/queries";

export const dynamic = "force-dynamic";

function parseJSON<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try { const v = JSON.parse(raw); return v ?? fallback; } catch { return fallback; }
}

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await db.event.findFirst({
    where: { OR: [{ slug: id }, { id }] },
    include: { category: true, organizer: true, tiers: { orderBy: { priceInr: "asc" } }, registrations: { where: { status: "CONFIRMED" } }, promotions: { where: { status: "ACTIVE" }, orderBy: { createdAt: "desc" } } },
  });
  if (!event || event.status === "CANCELLED") notFound();
  const config = await getPlatformConfig();
  const totalSold = event.registrations.reduce((s, r) => s + r.quantity, 0);
  const tierSold = (tierId: string) => event.registrations.filter((r) => r.tierId === tierId).reduce((s, r) => s + r.quantity, 0);
  const hasActivePromo = event.promotions.length > 0;

  const roadmap = parseJSON<{ day: string; date: string; title: string; description: string }[]>(event.roadmap, []).filter((r) => r.day || r.title);
  const prizes = parseJSON<{ position: string; prize: string }[]>(event.prizes, []).filter((p) => p.position || p.prize);
  const committee = parseJSON<{ name: string; role: string }[]>(event.committee, []).filter((c) => c.name);
  const sponsors = parseJSON<{ name: string; tier: string }[]>(event.sponsors, []).filter((s) => s.name);
  const faq = parseJSON<{ q: string; a: string }[]>(event.faq, []).filter((f) => f.q);
  const prospectus = event.prospectus?.trim() || "";

  const seatsLeft = event.capacity - totalSold;
  const statusLabel = seatsLeft <= 0 ? "Sold out" : seatsLeft < event.capacity * 0.15 ? "Closing soon" : "Open";

  return (
    <div className="bg-background">
      <section className="relative">
        <div className="relative h-[18rem] w-full overflow-hidden sm:h-[24rem]">
          <img src={event.coverImageUrl} alt={event.title} className="size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />
          <div className="absolute inset-x-0 bottom-0">
            <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
              <Button asChild variant="ghost" size="sm" className="mb-3 text-white hover:bg-white/15 hover:text-white"><Link href="/calendar"><ArrowLeft className="size-4" />Back to calendar</Link></Button>
              <div className="flex flex-wrap items-center gap-2">
                {event.category && (<span className="rounded-full px-3 py-1 text-xs font-semibold text-white shadow" style={{ backgroundColor: event.category.color, boxShadow: `0 0 12px ${event.category.color}55` }}>{event.category.name}</span>)}
                {hasActivePromo && (<span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-cyan-300 backdrop-blur"><Sparkles className="size-3" />Sponsored</span>)}
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{event.ticketType === "FREE" ? "Free entry" : "Paid tickets"}</span>
              </div>
              <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">{event.title}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-indigo-100">
                <span className="inline-flex items-center gap-1.5"><Calendar className="size-4 text-cyan-400" />{formatDate(event.startDate)} → {formatDate(event.endDate)}</span>
                <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-cyan-400" />{event.venue}, {event.city}</span>
                <span className="inline-flex items-center gap-1.5"><Users2 className="size-4 text-cyan-400" />by {event.organizer.name}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="min-w-0 space-y-6">
            <div className="festsync-card grid grid-cols-2 gap-4 p-5 sm:grid-cols-3 lg:grid-cols-5">
              <Fact icon={Calendar} label="Starts" value={formatDate(event.startDate)} />
              <Fact icon={Clock} label="Time" value={`${formatTime(event.startDate)}`} />
              <Fact icon={Building2} label="City" value={event.city} />
              <Fact icon={Users} label="Capacity" value={`${event.capacity}`} />
              <Fact icon={Tag} label="Status" value={statusLabel} highlight={statusLabel === "Open"} />
            </div>
            <Section title="About this event" icon={Sparkles}><p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{event.description}</p></Section>
            {roadmap.length > 0 && (<Section title="Roadmap & Schedule" icon={Route}><div className="space-y-3">{roadmap.map((r, i) => (<div key={i} className="relative flex gap-4 rounded-xl border border-border bg-card/40 p-4"><div className="flex flex-col items-center"><span className="festsync-gradient flex size-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white neon-glow-indigo">{r.day || `D${i + 1}`}</span>{i < roadmap.length - 1 && (<span className="mt-1 w-px flex-1 bg-gradient-to-b from-primary/40 to-transparent" />)}</div><div className="min-w-0 flex-1">{r.date && (<span className="text-xs font-semibold text-cyan-300">{r.date}</span>)}<h4 className="mt-0.5 text-sm font-bold">{r.title}</h4>{r.description && (<p className="mt-1 text-xs text-muted-foreground">{r.description}</p>)}</div></div>))}</div></Section>)}
            {prizes.length > 0 && (<Section title="Prizes & Rewards" icon={Trophy}><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{prizes.map((p, i) => (<div key={i} className="festsync-card relative overflow-hidden p-4"><div className="absolute right-3 top-3 text-amber-400/20"><Award className="size-10" /></div><div className="relative"><div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{p.position}</div><div className="mt-1 text-xl font-extrabold neon-text-gradient">{p.prize}</div></div></div>))}</div></Section>)}
            {prospectus && (<Section title="Prospectus" icon={Building2} action={<PrintProspectus title={event.title} markdown={prospectus} />}><div className="prose prose-invert max-w-none text-sm text-muted-foreground [&_h1]:text-foreground [&_h2]:text-foreground [&_h2]:font-bold [&_h2]:text-base [&_h2]:mt-4 [&_h3]:text-foreground [&_strong]:text-foreground [&_a]:text-cyan-300 [&_ul]:list-disc [&_ol]:list-decimal [&_li]:mt-1"><ReactMarkdown components={{ h1: ({ children }) => (<h2 className="!mt-4 !text-base !font-bold !text-foreground">{children}</h2>) }}>{prospectus}</ReactMarkdown></div></Section>)}
            {committee.length > 0 && (<Section title="Organising Committee" icon={Users2}><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{committee.map((c, i) => (<div key={i} className="festsync-card flex items-center gap-3 p-4"><div className="festsync-gradient flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white">{c.name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase()}</div><div className="min-w-0"><div className="truncate text-sm font-bold">{c.name}</div><div className="truncate text-xs text-muted-foreground">{c.role}</div></div></div>))}</div></Section>)}
            {sponsors.length > 0 && (<Section title="Sponsors & Partners" icon={Award}><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{sponsors.map((s, i) => (<div key={i} className="festsync-card flex flex-col items-center gap-2 p-5 text-center"><div className="flex size-12 items-center justify-center rounded-xl border border-border text-lg font-extrabold text-cyan-300">{s.name[0]?.toUpperCase()}</div><div className="text-sm font-bold">{s.name}</div>{s.tier && (<span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">{s.tier}</span>)}</div>))}</div></Section>)}
            {faq.length > 0 && (<Section title="FAQ" icon={HelpCircle}><Accordion type="single" collapsible className="w-full">{faq.map((f, i) => (<AccordionItem key={i} value={`faq-${i}`}><AccordionTrigger className="text-left text-sm font-semibold">{f.q}</AccordionTrigger><AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent></AccordionItem>))}</Accordion></Section>)}
            {(event.contactEmail || event.contactPhone || event.contactInstagram) && (<Section title="Contact" icon={Mail}><div className="flex flex-wrap gap-3">{event.contactEmail && (<a href={`mailto:${event.contactEmail}`} className="festsync-card flex items-center gap-2 p-3 text-sm hover:border-primary/40"><Mail className="size-4 text-cyan-400" />{event.contactEmail}</a>)}{event.contactPhone && (<a href={`tel:${event.contactPhone}`} className="festsync-card flex items-center gap-2 p-3 text-sm hover:border-primary/40"><Phone className="size-4 text-cyan-400" />{event.contactPhone}</a>)}{event.contactInstagram && (<a href={`https://instagram.com/${event.contactInstagram.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer" className="festsync-card flex items-center gap-2 p-3 text-sm hover:border-primary/40"><Instagram className="size-4 text-cyan-400" />{event.contactInstagram}</a>)}</div></Section>)}
            <div className="festsync-card flex items-center gap-4 p-5"><div className="festsync-gradient flex size-12 items-center justify-center rounded-2xl text-white font-extrabold text-lg">{event.organizer.name.split(" ").map((s) => s[0]).slice(0, 2).join("")}</div><div className="flex-1"><div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Organised by</div><div className="text-base font-bold">{event.organizer.name}</div><div className="text-xs text-muted-foreground">{event.organizer.college ?? "Independent organiser"} · {event.organizer.city}</div></div><ShieldCheck className="size-5 text-primary" /></div>
          </div>
          <div>
            <RegisterPanel eventId={event.id} eventTitle={event.title} ticketType={event.ticketType as "FREE" | "PAID"} tiers={event.tiers.map((t) => ({ id: t.id, name: t.name, priceInr: t.priceInr, capacity: t.capacity, sold: tierSold(t.id) }))} capacity={event.capacity} totalSold={totalSold} minTickets={event.minTickets} maxTickets={event.maxTickets} feePercent={config.feePercent} />
          </div>
        </div>
      </section>
    </div>
  );
}

function Section({ title, icon: Icon, children, action }: { title: string; icon: any; children: React.ReactNode; action?: React.ReactNode }) {
  return (<div className="festsync-card p-6"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><h2 className="flex items-center gap-2 text-base font-bold"><Icon className="size-4 text-cyan-400" />{title}</h2>{action}</div><div className="mt-4">{children}</div></div>);
}

function Fact({ icon: Icon, label, value, highlight }: { icon: any; label: string; value: string; highlight?: boolean }) {
  return (<div className="flex items-start gap-2"><Icon className="mt-0.5 size-4 shrink-0 text-cyan-400" /><div className="min-w-0"><div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div><div className={`truncate text-sm font-semibold ${highlight ? "text-cyan-300" : ""}`}>{value}</div></div></div>);
}

void formatINR;
void formatINRPlain;
void Printer;