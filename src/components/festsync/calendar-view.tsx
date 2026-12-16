"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, CalendarDays, Filter, X, MapPin, Clock, LayoutList, Grid3x3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatDateShort, formatTime, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

type CalEvent = { id: string; title: string; slug: string; startDate: string; endDate: string; city: string; venue: string; ticketType: string; category: { id: string; name: string; color: string; slug: string } | null };
type CategoryLite = { id: string; name: string; color: string; slug: string };

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function toYMD(d: Date) { const y = d.getFullYear(); const m = String(d.getMonth() + 1).padStart(2, "0"); const day = String(d.getDate()).padStart(2, "0"); return `${y}-${m}-${day}`; }
function sameDay(a: Date, b: Date) { return toYMD(a) === toYMD(b); }

export function CalendarView({ events, categories, cities, initialCity = "ALL" }: { events: CalEvent[]; categories: CategoryLite[]; cities: string[]; initialCity?: string }) {
  const today = new Date();
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState<string | null>(toYMD(today));
  const [dayDialogOpen, setDayDialogOpen] = useState(false);
  const [overflowDialog, setOverflowDialog] = useState<{ open: boolean; day: string | null }>({ open: false, day: null });
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [cityFilter, setCityFilter] = useState<string>(initialCity);
  const [view, setView] = useState<"month" | "list">("month");
  const ounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); if (typeof window !== "undefined" && window.innerWidth < 768) { setView("list"); } }, []);
  useEffect(() => { setCityFilter(initialCity); }, [initialCity]);

  const filtered = useMemo(() => { return events.filter((e) => { if (categoryFilter !== "ALL" && e.category?.slug !== categoryFilter) return false; if (cityFilter !== "ALL" && e.city !== cityFilter) return false; return true; }); }, [events, categoryFilter, cityFilter]);

  const grid = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const startWeekday = first.getDay();
    const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const cells: { date: Date | null }[] = [];
    for (let i = 0; i < startWeekday; i++) cells.push({ date: null });
    for (let d = 1; d <= daysInMonth; d++) cells.push({ date: new Date(cursor.getFullYear(), cursor.getMonth(), d) });
    while (cells.length % 7 !== 0) cells.push({ date: null });
    return cells;
  }, [cursor]);

  const eventsByDay = useMemo(() => {
    const map: Record<string, CalEvent[]> = {};
    for (const e of filtered) { const key = toYMD(new Date(e.startDate)); (map[key] ||= []).push(e); }
    return map;
  }, [filtered]);

  const dayDialogEvents = selectedDay ? eventsByDay[selectedDay] ?? [] : [];
  const overflowEvents = overflowDialog.day ? eventsByDay[overflowDialog.day] ?? [] : [];

  const sortedList = useMemo(() => [...filtered].sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()), [filtered]);

  function goPrev() { setCursor((c) => new Date(c.getFullYear(), c.getMonth() - 1, 1)); }
  function goNext() { setCursor((c) => new Date(c.getFullYear(), c.getMonth() + 1, 1)); }
  function goToday() { setCursor(new Date(today.getFullYear(), today.getMonth(), 1)); setSelectedDay(toYMD(today)); }
  function clearFilters() { setCategoryFilter("ALL"); setCityFilter("ALL"); }
  function openDayDialog(day: string) { setSelectedDay(day); setDayDialogOpen(true); }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="festsync-outline" onClick={goPrev} aria-label="Previous month"><ChevronLeft className="size-4" /></Button>
          <div className="min-w-[10rem] text-center text-lg font-extrabold"><span className="neon-text-gradient">{MONTHS[cursor.getMonth()]}</span> {cursor.getFullYear()}</div>
          <Button variant="outline" size="icon" className="festsync-outline" onClick={goNext} aria-label="Next month"><ChevronRight className="size-4" /></Button>
          <Button variant="ghost" size="sm" onClick={goToday}>Today</Button>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-border bg-card p-0.5">
            <button onClick={() => setView("month")} className={cn("inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors", view === "month" ? "bg-primary/20 text-cyan-300" : "text-muted-foreground hover:text-foreground")} aria-pressed={view === "month"}><Grid3x3 className="size-3.5" />Month</button>
            <button onClick={() => setView("list")} className={cn("inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors", view === "list" ? "bg-primary/20 text-cyan-300" : "text-muted-foreground hover:text-foreground")} aria-pressed={view === "list"}><LayoutList className="size-3.5" />List</button>
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground"><Filter className="size-3.5" />Filter</span>
        <Select value={cityFilter} onValueChange={setCityFilter}><SelectTrigger className="h-8 w-[10rem]"><SelectValue placeholder="City" /></SelectTrigger><SelectContent><SelectItem value="ALL">All cities</SelectItem>{cities.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}</SelectContent></Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}><SelectTrigger className="h-8 w-[10rem]"><SelectValue placeholder="Category" /></SelectTrigger><SelectContent><SelectItem value="ALL">All categories</SelectItem>{categories.map((c) => (<SelectItem key={c.id} value={c.slug}><span className="inline-flex items-center gap-2"><span className="size-2 rounded-full" style={{ backgroundColor: c.color }} />{c.name}</span></SelectItem>))}</SelectContent></Select>
        {(categoryFilter !== "ALL" || cityFilter !== "ALL") && (<Button variant="ghost" size="sm" onClick={clearFilters}><X className="size-3.5" />Clear</Button>)}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {categories.map((c) => (
          <button key={c.id} onClick={() => setCategoryFilter(c.slug)} className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all", categoryFilter === c.slug ? "border-transparent text-white" : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-cyan-300")} style={categoryFilter === c.slug ? { backgroundColor: c.color, boxShadow: `0 0 14px ${c.color}66` } : undefined}><span className="size-2 rounded-full" style={{ backgroundColor: c.color }} />{c.name}</button>
        ))}
      </div>
      {view === "list" && (
        <div className="mt-6 space-y-2">
          {sortedList.length === 0 ? (<div className="festsync-card p-10 text-center text-sm text-muted-foreground">No events match your filters.</div>) : (
            sortedList.map((e) => (
              <Link key={e.id} href={`/events/${e.slug}`} className="festsync-card festsync-card-hover flex items-center gap-4 p-3">
                <div className="hidden sm:flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg text-white" style={{ backgroundColor: e.category?.color ?? "#6C19F8", boxShadow: `0 0 12px ${e.category?.color ?? "#6C19F8"}55` }}><span className="text-[10px] uppercase">{formatDateShort(e.startDate).split(" ")[1]}</span><span className="text-lg font-extrabold leading-none">{formatDateShort(e.startDate).split(" ")[0]}</span></div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5"><span className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white" style={{ backgroundColor: e.category?.color ?? "#64748B" }}>{e.category?.name ?? "Event"}</span><span className="text-[10px] text-muted-foreground">{formatDateShort(e.startDate)} · {formatTime(e.startDate)}</span></div>
                  <div className="mt-1 truncate text-sm font-bold">{e.title}</div>
                  <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3 text-cyan-400" /><span className="truncate">{e.venue}, {e.city}</span></div>
                </div>
                <div className="hidden text-right sm:block"><div className="text-xs font-semibold text-cyan-300">{e.ticketType === "FREE" ? "Free" : "Paid"}</div><div className="text-[10px] text-muted-foreground">→</div></div>
              </Link>
            ))
          )}
        </div>
      )}
      {view === "month" && (
        <div className="mt-6">
          <div className="festsync-card overflow-hidden">
            <div className="grid grid-cols-7 border-b border-border bg-card/60">
              {WEEKDAYS.map((d) => (<div key={d} className="px-1 py-2 text-center text-[10px] font-semibold uppercase tracking-wider text-cyan-300 sm:text-xs"><span className="hidden sm:inline">{d}</span><span className="sm:hidden">{d[0]}</span></div>))}
            </div>
            <div className="grid grid-cols-7">
              {grid.map((cell, i) => {
                if (!cell.date) return (<div key={i} className="min-h-[5rem] border-b border-r border-border bg-background/40 sm:min-h-[6.5rem]" />);
                const key = toYMD(cell.date);
                const dayEvents = eventsByDay[key] ?? [];
                const isToday = sameDay(cell.date, today);
                return (
                  <button key={i} onClick={() => openDayDialog(key)} className="group min-h-[5rem] border-b border-r border-border p-1 text-left align-top transition-colors hover:bg-primary/5 focus:outline-none focus-visible:bg-primary/10 sm:min-h-[6.5rem] sm:p-1.5" aria-label={`${formatDate(cell.date)} — ${dayEvents.length} events`}>
                    <div className="flex items-center justify-between">
                      <span className={cn("inline-flex size-5 items-center justify-center rounded-full text-[11px] font-semibold transition-all sm:size-6 sm:text-xs", isToday ? "bg-cyan-400/15 text-cyan-300 ring-1 ring-inset ring-cyan-400/60 shadow-[0_0_12px_rgba(34,211,238,0.35)]" : "text-muted-foreground group-hover:text-foreground")}>{cell.date.getDate()}</span>
                      {dayEvents.length > 0 && (<span className="text-[9px] font-bold text-muted-foreground sm:text-[10px]">{dayEvents.length}</span>)}
                    </div>
                    <div className="mt-1 space-y-0.5">
                      {dayEvents.slice(0, 3).map((e) => (<Link key={e.id} href={`/events/${e.slug}`} onClick={(ev) => ev.stopPropagation()} className="block truncate rounded px-1 py-0.5 text-[9px] font-medium text-white transition-all hover:brightness-125 sm:text-[10px]" style={{ backgroundColor: (e.category?.color ?? "#64748B") + "CC", boxShadow: `0 0 8px ${(e.category?.color ?? "#64748B")}44` }} title={e.title}>{e.title}</Link>))}
                      {dayEvents.length > 3 && (<button onClick={(ev) => { ev.stopPropagation(); setOverflowDialog({ open: true, day: key }); }} className="px-1 text-[9px] font-medium text-cyan-300 hover:underline sm:text-[10px]">+{dayEvents.length - 3} more</button>)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">Tip: click any day to see all events that day. Mobile users can switch to List view for a cleaner scroll.</p>
        </div>
      )}
      <div className="mt-8"><h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{filtered.length} event{filtered.length === 1 ? "" : "s"} match your filters</h3></div>
      <Dialog open={dayDialogOpen} onOpenChange={setDayDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{selectedDay ? formatDate(new Date(selectedDay)) : "Pick a day"}</DialogTitle><DialogDescription>{dayDialogEvents.length === 0 ? "No events on this day. Try another day or clear filters." : `${dayDialogEvents.length} event${dayDialogEvents.length === 1 ? "" : "s"} on this day.`}</DialogDescription></DialogHeader>
          <div className="max-h-[24rem] space-y-2 overflow-y-auto festsync-scroll pr-1">
            {dayDialogEvents.length === 0 ? (<div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">Nothing here yet.</div>) : (
              dayDialogEvents.map((e) => (<Link key={e.id} href={`/events/${e.slug}`} className="block rounded-lg border border-border p-3 transition-colors hover:border-primary/40 hover:bg-primary/5"><div className="flex items-center justify-between"><span className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white" style={{ backgroundColor: e.category?.color ?? "#64748B" }}>{e.category?.name ?? "Event"}</span><span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><Clock className="size-3" />{formatTime(e.startDate)}</span></div><div className="mt-1.5 text-sm font-semibold leading-snug">{e.title}</div><div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3" />{e.venue}, {e.city}</div></Link>))
            )}
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={overflowDialog.open} onOpenChange={(o) => setOverflowDialog({ open: o, day: overflowDialog.day })}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{overflowDialog.day ? formatDate(new Date(overflowDialog.day)) : ""}</DialogTitle><DialogDescription>{overflowEvents.length} events on this day.</DialogDescription></DialogHeader>
          <div className="max-h-[24rem] space-y-2 overflow-y-auto festsync-scroll pr-1">
            {overflowEvents.map((e) => (<Link key={e.id} href={`/events/${e.slug}`} className="block rounded-lg border border-border p-3 transition-colors hover:border-primary/40 hover:bg-primary/5"><div className="flex items-center justify-between"><span className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white" style={{ backgroundColor: e.category?.color ?? "#64748B" }}>{e.category?.name ?? "Event"}</span><span className="text-[10px] text-muted-foreground">{formatTime(e.startDate)}</span></div><div className="mt-1.5 text-sm font-semibold">{e.title}</div><div className="mt-0.5 text-xs text-muted-foreground">{e.venue}, {e.city}</div></Link>))}
          </div>
        </DialogContent>
      </Dialog>
      <span className="hidden"><CalendarDays /><Badge />{mounted ? "" : ""}</span>
    </div>
  );
}