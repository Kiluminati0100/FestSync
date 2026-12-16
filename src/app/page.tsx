import Link from "next/link";
import { ArrowRight, CalendarDays, Users, Wallet, ShieldCheck, Sparkles, Ticket, Search, Rocket, MapPin, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LiveStatsStrip } from "@/components/festsync/live-stats";
import { EventCard } from "@/components/festsync/event-card";
import { LogoMark } from "@/components/festsync/logo";
import { getFeaturedEvents, getUpcomingEvents, getLiveStats } from "@/lib/queries";
import { HOME_CITIES } from "@/lib/cities";

export default async function LandingPage() {
  const [featured, upcoming, stats] = await Promise.all([getFeaturedEvents(6), getUpcomingEvents(8), getLiveStats()]);
  return (
    <div className="bg-background">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0" aria-hidden>
          <div className="neon-orb neon-orb-1 size-[22rem] -left-16 -top-20" />
          <div className="neon-orb neon-orb-2 size-[26rem] right-[-5rem] top-8" />
          <div className="neon-orb neon-orb-3 size-[19rem] left-1/3 bottom-[-6rem]" />
        </div>
        <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "linear-gradient(rgba(108,25,248,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(108,25,248,0.08) 1px, transparent 1px)", backgroundSize: "48px 48px", maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)" }} aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-300 backdrop-blur"><Sparkles className="size-3.5" />Live across {HOME_CITIES.length}+ Indian cities</span>
              <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"><span className="neon-text-gradient">Every campus event.</span><br /><span className="text-foreground">One neon calendar.</span></h1>
              <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">FestSync is India's hub for college fests, hackathons, open mics, sports tournaments, and workshops &mdash; posted by organisers, discovered by students, live across every city.</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="festsync-primary border-0 text-base"><Link href="/calendar">Explore events<ArrowRight className="size-4" /></Link></Button>
                <Button asChild size="lg" className="festsync-cta border-0 text-base"><Link href="/dashboard/events/new"><Rocket className="size-4" />Post your event</Link></Button>
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-4 text-cyan-400" />Secure checkout</span>
                <span className="inline-flex items-center gap-1.5"><Sparkles className="size-4 text-cyan-400" />Set up in minutes</span>
                <span className="inline-flex items-center gap-1.5"><Ticket className="size-4 text-cyan-400" />Free events stay free</span>
              </div>
            </div>
            <div className="relative hidden lg:block">
              <div className="festsync-card absolute -top-6 right-6 w-72 rotate-3 p-4 neon-glow-indigo">
                <div className="flex items-center justify-between"><span className="rounded-full px-2 py-0.5 text-xs font-semibold text-white" style={{ backgroundColor: "#EC4899", boxShadow: "0 0 10px rgba(236,72,153,0.45)" }}>Hackathon</span><span className="text-xs text-muted-foreground">Mumbai</span></div>
                <h3 className="mt-2 text-sm font-bold">HackTheNorthIndo &mdash; 24h</h3>
                <p className="mt-1 text-xs text-muted-foreground">&#8377;1,00,000 prize pool &middot; VJTI</p>
                <div className="mt-3 flex items-center justify-between text-xs"><span className="font-semibold text-cyan-300">Free entry</span><span className="text-muted-foreground">318 / 500</span></div>
              </div>
              <div className="festsync-card absolute top-44 left-0 w-72 -rotate-3 p-4 neon-glow-pink">
                <div className="flex items-center justify-between"><span className="rounded-full px-2 py-0.5 text-xs font-semibold text-white" style={{ backgroundColor: "#6C19F8", boxShadow: "0 0 10px rgba(108,25,248,0.45)" }}>Fest</span><span className="text-xs text-muted-foreground">Bengaluru</span></div>
                <h3 className="mt-2 text-sm font-bold">Horizon 2026 &mdash; Tech Fest</h3>
                <p className="mt-1 text-xs text-muted-foreground">Robotics &middot; Drone racing &middot; Concert</p>
                <div className="mt-3 flex items-center justify-between text-xs"><span className="font-semibold text-cyan-300">From &#8377;799</span><span className="text-muted-foreground">642 / 1200 VIP</span></div>
              </div>
              <div className="festsync-card absolute bottom-0 right-10 flex rotate-2 items-center gap-3 p-4 neon-glow-cyan">
                <LogoMark className="size-10" />
                <div><div className="text-sm font-bold">8,000+ seats booked</div><div className="text-xs text-muted-foreground">on FestSync this season</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto -mt-10 max-w-7xl px-4 relative z-10 sm:px-6 lg:px-8"><LiveStatsStrip stats={stats} /></section>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="festsync-card flex flex-col items-center gap-3 p-6 text-center sm:flex-row sm:justify-center sm:gap-6 sm:text-left">
          <Building2 className="size-6 text-cyan-400" />
          <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">Built for campus India</span> &mdash; college fest committees, hackathon organisers, cultural secretaries, and sports councils across {HOME_CITIES.length}+ cities.</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Location-aware</p><h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Discover by city</h2></div>
          <Button asChild variant="outline" size="sm" className="festsync-outline"><Link href="/discover"><MapPin className="size-4" />Near me</Link></Button>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {HOME_CITIES.map((c) => (
            <Link key={c} href={`/calendar?city=${encodeURIComponent(c)}`} className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-all hover:border-primary/50 hover:text-cyan-300 hover:shadow-[0_0_14px_rgba(108,25,248,0.18)]"><MapPin className="size-3.5 text-cyan-400/70 group-hover:text-cyan-400" />{c}</Link>
          ))}
        </div>
      </section>
      <section id="featured" className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Promoted by organisers</p><h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Featured this week</h2></div>
          <Button asChild variant="ghost" size="sm"><Link href="/calendar">See full calendar<ArrowRight className="size-4" /></Link></Button>
        </div>
        {featured.length > 0 ? (
          <>
            <div className="mt-6 hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4">
              {featured.map(({ event }) => (<EventCard key={event.id} id={event.id} title={event.title} slug={event.slug} coverImageUrl={event.coverImageUrl} city={event.city} venue={event.venue} startDate={event.startDate} category={event.category} ticketType={event.ticketType} tiers={event.tiers} featured sponsored />))}
            </div>
            <div className="mt-6 flex snap-x gap-4 overflow-x-auto pb-3 sm:hidden festsync-scroll">
              {featured.map(({ event }) => (<div key={event.id} className="w-72 shrink-0 snap-start"><EventCard id={event.id} title={event.title} slug={event.slug} coverImageUrl={event.coverImageUrl} city={event.city} venue={event.venue} startDate={event.startDate} category={event.category} ticketType={event.ticketType} tiers={event.tiers} featured sponsored /></div>))}
            </div>
          </>
        ) : (<p className="mt-6 text-sm text-muted-foreground">No promoted events right now.</p>)}
      </section>
      <section id="upcoming" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Just listed</p><h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Upcoming events</h2></div>
          <Button asChild variant="outline" size="sm" className="festsync-outline"><Link href="/calendar"><CalendarDays className="size-4" />Open calendar</Link></Button>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {upcoming.map((e) => (<EventCard key={e.id} id={e.id} title={e.title} slug={e.slug} coverImageUrl={e.coverImageUrl} city={e.city} venue={e.venue} startDate={e.startDate} category={e.category} ticketType={e.ticketType} tiers={e.tiers} />))}
        </div>
      </section>
      <section className="border-y border-border bg-card/30">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="text-center"><p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">How FestSync works</p><h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">From idea to registrations in minutes</h2></div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[{ n: "01", icon: Search, title: "Discover on one calendar", body: "Students browse a single neon calendar of every approved event in their city &mdash; no more digging through Instagram bios." }, { n: "02", icon: Ticket, title: "Register or grab a ticket", body: "One click on a free event registers instantly. Paid events use a secure checkout that confirms in seconds and issues a reference code." }, { n: "03", icon: Wallet, title: "Organisers stay in control", body: "Post events, track registrations and revenue, and promote your event to reach more students &mdash; all from one dashboard." }].map((s) => (
              <div key={s.n} className="festsync-card festsync-card-hover p-6">
                <div className="flex items-center justify-between"><span className="festsync-gradient flex size-10 items-center justify-center rounded-xl text-white neon-glow-indigo"><s.icon className="size-5" /></span><span className="text-3xl font-extrabold text-muted-foreground/30">{s.n}</span></div>
                <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 text-center sm:p-12">
          <div className="absolute inset-0" aria-hidden><div className="neon-orb neon-orb-1 size-56 left-[-2rem] top-[-2rem]" /><div className="neon-orb neon-orb-2 size-56 right-[-2rem] bottom-[-2rem]" /></div>
          <div className="relative">
            <h2 className="text-2xl font-extrabold sm:text-3xl">Ready to fill your fest?</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Sign up free as a guest or organiser. The admin panel is invitation-only.</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="festsync-cta border-0"><Link href="/signup">Create your account</Link></Button>
              <Button asChild size="lg" variant="outline" className="festsync-outline"><Link href="/login">I already have one</Link></Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Secure payments &middot; Powered by FestSync</p>
          </div>
        </div>
      </section>
    </div>
  );
}

void Users;