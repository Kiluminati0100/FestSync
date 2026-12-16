"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, LocateFixed, Loader2, Calendar, Filter, Sparkles, Ticket, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ALL_CITIES, RADIUS_OPTIONS, nearestCity, citiesWithinRadius } from "@/lib/cities";
import { formatDate, formatDateShort, formatTime, formatINR } from "@/lib/format";
import { useStoredCity, setStoredCity } from "@/components/festsync/city-selector";
import { cn } from "@/lib/utils";

type DiscoverEvent = { id: string; title: string; slug: string; coverImageUrl: string; startDate: string; endDate: string; city: string; venue: string; ticketType: string; organizerName: string; categoryName: string; categoryColor: string; categorySlug: string; promoTier: string | null };
type CategoryLite = { id: string; name: string; color: string; slug: string };

export function DiscoverPanel({ initialCity, events, categories }: { initialCity: string | null; events: DiscoverEvent[]; categories: CategoryLite[] }) {
  const ode, setMode] = useState<"city" | "nearme">("city");
  const storedCity = useStoredCity();
  const [userOverride, setUserOverride] = useState<string | null>(null);
  const city = userOverride ?? initialCity ?? storedCity;
  const [radius, setRadius] = useState<number>(25);
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const activeCities = useMemo(() => {
    if (mode === "nearme") return citiesWithinRadius(city, radius);
    return [city];
  }, ode, city, radius]);

  const filtered = useMemo(() => {
    return events.filter((e) => activeCities.includes(e.city)).filter((e) => categoryFilter === "ALL" ? true : e.categorySlug === categoryFilter);
  }, [events, activeCities, categoryFilter]);

  const grouped = useMemo(() => {
    const map: Record<string, DiscoverEvent[]> = {};
    for (const e of filtered) { const key = formatDateShort(e.startDate); (map[key] ||= []).push(e); }
    return Object.entries(map);
  }, [filtered]);

  const spotlights = useMemo(() => filtered.filter((e) => e.promoTier === "SPOTLIGHT" && (mode === "city" ? e.city === city : true)), [filtered, mode, city]);

  function useNearMe() {
    setGeoError(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) { setGeoError("Geolocation is not available on this device."); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nearest = nearestCity(pos.coords.latitude, pos.coords.longitude);
        if (nearest) { setUserOverride(nearest.name); setStoredCity(nearest.name); setMode("nearme"); }
        else setGeoError("Could not find a nearby city. Pick one manually.");
        setLocating(false);
      },
      (err) => { setGeoError(err.code === err.PERMISSION_DENIED ? "Location permission denied. Pick a city manually." : "Could not get your location. Pick a city manually."); setLocating(false); },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  }

  function chooseCity(c: string) { setUserOverride(c); setMode("city"); setStoredCity(c); }

  return (
    <div className="bg-background">
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0" aria-hidden><div className="neon-orb neon-orb-1 size-72 left-[-2rem] top-[-2rem]" /><div className="neon-orb neon-orb-3 size-72 right-[-2rem] bottom-[-3rem]" /></div>
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Location-first discovery</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl"><span className="neon-text-gradient">Discover</span> events near you</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">Pick your city or let us find events near you. Results are grouped by date and sorted with promoted events on top.</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="festsync-card flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:gap-4">
          <div className="flex-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">City</label>
            <Select value={city} onValueChange={chooseCity}><SelectTrigger className="mt-1.5 w-full"><SelectValue placeholder="Pick a city" /></SelectTrigger><SelectContent>{ALL_CITIES.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}</SelectContent></Select>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <Button variant={mode === "nearme" ? "default" : "outline"} className={mode === "nearme" ? "festsync-primary border-0" : "festsync-outline"} onClick={useNearMe} disabled={locating}>{locating ? <Loader2 className="size-4 animate-spin" /> : <LocateFixed className="size-4" />}Near me</Button>
            {mode === "nearme" && (<div><label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Radius</label><Select value={String(radius)} onValueChange={(v) => setRadius(Number(v))}><SelectTrigger className="mt-1.5 w-28"><SelectValue /></SelectTrigger><SelectContent>{RADIUS_OPTIONS.map((r) => (<SelectItem key={r.value} value={String(r.value)}>{r.label}</SelectItem>))}</SelectContent></Select></div>)}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><MapPin className="size-3.5 text-cyan-400" />{mode === "nearme" ? (<span>Showing events in cities within <span className="font-semibold text-cyan-300">{radius} km</span> of <span className="font-semibold text-cyan-300">{city}</span> ({activeCities.length} cities matched)</span>) : (<span>Showing events in <span className="font-semibold text-cyan-300">{city}</span></span>)}</div>
        {geoError && (<div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-300"><AlertCircle className="size-4 shrink-0" />{geoError}</div>)}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground"><Filter className="size-3.5" />Category</span>
          <button onClick={() => setCategoryFilter("ALL")} className={cn("rounded-full border px-2.5 py-1 text-xs font-medium transition-all", categoryFilter === "ALL" ? "border-primary/50 bg-primary/15 text-cyan-300" : "border-border bg-card text-muted-foreground hover:border-primary/40")}>All</button>
          {categories.map((c) => (<button key={c.id} onClick={() => setCategoryFilter(c.slug)} className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all", categoryFilter === c.slug ? "border-transparent text-white" : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-cyan-300")} style={categoryFilter === c.slug ? { backgroundColor: c.color, boxShadow: `0 0 14px ${c.color}66` } : undefined}><span className="size-2 rounded-full" style={{ backgroundColor: c.color }} />{c.name}</button>))}
        </div>
        {spotlights.length > 0 && (<div className="mt-6"><div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pink-300"><Sparkles className="size-3.5" />Spotlight in {city}</div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{spotlights.map((e) => (<DiscoverCard key={e.id} e={e} spotlight />))}</div></div>)}
        <div className="mt-8 space-y-8">
          {grouped.length === 0 ? (<div className="festsync-card p-12 text-center"><Calendar className="mx-auto size-10 text-muted-foreground" /><h3 className="mt-3 text-base font-bold">No events found</h3><p className="mt-1 text-sm text-muted-foreground">Try a different city, widen the radius, or clear the category filter.</p></div>) : (
            grouped.map(([day, dayEvents]) => (
              <div key={day}>
                <div className="mb-3 flex items-center gap-2"><Calendar className="size-4 text-cyan-400" /><h3 className="text-sm font-bold uppercase tracking-wider text-cyan-300">{day}</h3><Badge variant="secondary">{dayEvents.length}</Badge></div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{dayEvents.sort((a, b) => a.promoTier ? -1 : 0).map((e) => (<DiscoverCard key={e.id} e={e} />))}</div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function DiscoverCard({ e, spotlight }: { e: DiscoverEvent; spotlight?: boolean }) {
  return (
    <Link href={`/events/${e.slug}`} className={cn("festsync-card festsync-card-hover group block overflow-hidden", spotlight && "ring-1 ring-inset ring-pink-400/30")}>
      <div className="relative aspect-[16/9] overflow-hidden rounded-t-xl">
        <img src={e.coverImageUrl} alt={e.title} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white" style={{ backgroundColor: e.categoryColor, boxShadow: `0 0 12px ${e.categoryColor}66` }}>{e.categoryName}</span>
          {e.promoTier && (<span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300 backdrop-blur"><Sparkles className="size-2.5" />{e.promoTier === "SPOTLIGHT" ? "Spotlight" : e.promoTier === "FEATURED" ? "Featured" : "Sponsored"}</span>)}
        </div>
      </div>
      <div className="p-4">
        <h3 className="line-clamp-2 text-sm font-bold">{e.title}</h3>
        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><Clock className="size-3.5 text-cyan-400" />{formatTime(e.startDate)}</div>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground"><MapPin className="size-3.5 text-cyan-400" /><span className="truncate">{e.venue}, {e.city}</span></div>
        <div className="mt-3 flex items-center justify-between border-t border-border pt-3"><span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground"><Ticket className="size-3.5" />{e.ticketType === "FREE" ? "Free entry" : "Paid tickets"}</span><span className="text-xs font-semibold text-cyan-300">View →</span></div>
      </div>
    </Link>
  );
}

void formatDate;
void formatINR;