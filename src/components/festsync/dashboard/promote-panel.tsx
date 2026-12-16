"use client";
import { useState } from "react";
import Link from "next/link";
import { Megaphone, ArrowLeft, Sparkles, CheckCircle2, Lock, Loader2, Crown, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PROMOTION_TIERS, formatDate, formatINR, formatINRPlain } from "@/lib/format";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type EventOption = { id: string; title: string; slug: string; status: string; startDate: string; categoryName: string };
type ActivePromo = { id: string; tier: string; amountPaidInr: number; startAt: string; endAt: string; eventTitle: string; eventId: string };

const TIER_ICON: Record<string, any> = { STANDARD: Star, FEATURED: Sparkles, SPOTLIGHT: Crown };

export function PromotePanel({ events, activePromos }: { events: EventOption[]; activePromos: ActivePromo[] }) {
  const { toast } = useToast();
  const [eventId, setEventId] = useState<string>(events[0]?.id ?? "");
  const [tierId, setTierId] = useState<string>("STANDARD");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ ok: true; tierName: string; amount: number; eventTitle: string } | { ok: false; error: string } | null>(null);

  const selectedTier = PROMOTION_TIERS.find((t) => t.id === tierId)!;

  function openCheckout() {
    if (!eventId) { toast({ title: "Pick an event", description: "Choose which event to promote.", variant: "destructive" }); return; }
    setOpen(true); setResult(null);
  }

  async function confirm() {
    setLoading(true);
    try {
      const res = await fetch(`/api/events/${eventId}/promote`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tier: tierId }) });
      const data = await res.json();
      if (!res.ok) { setResult({ ok: false, error: data?.error ?? "Failed" }); return; }
      setResult({ ok: true, tierName: data.tierName, amount: data.amountPaidInr, eventTitle: events.find((e) => e.id === eventId)?.title ?? "" });
      toast({ title: "Promotion activated!", description: `Your event is now ${data.tierName} promoted.` });
    } catch (e: any) { setResult({ ok: false, error: e?.message ?? "Network error" }); }
    finally { setLoading(false); }
  }

  return (
    <div className="bg-background">
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <Button asChild variant="ghost" size="sm" className="mb-2"><Link href="/dashboard"><ArrowLeft className="size-4" />Back to dashboard</Link></Button>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Promote your event</h1>
          <p className="mt-1 text-sm text-muted-foreground">Buy a promotion slot to feature your event in the home Featured strip, pin it to the top of the calendar, and reach more students. Pricing is visible to organisers only.</p>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {events.length === 0 ? (
          <div className="festsync-card flex flex-col items-center p-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-muted-foreground"><Megaphone className="size-6" /></span>
            <h3 className="mt-3 text-base font-bold">No events to promote yet</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">Post an event first, then come back here to give it a boost.</p>
            <Button asChild className="mt-4 festsync-cta border-0"><Link href="/dashboard/events/new">Post a new event</Link></Button>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
            <div className="space-y-4">
              <div className="festsync-card p-5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Event to promote</label>
                <Select value={eventId} onValueChange={setEventId}><SelectTrigger className="mt-2 w-full"><SelectValue placeholder="Pick an event" /></SelectTrigger><SelectContent>{events.map((e) => (<SelectItem key={e.id} value={e.id}>{e.title} — {e.categoryName}</SelectItem>))}</SelectContent></Select>
                {eventId && (<div className="mt-2 text-xs text-muted-foreground">Status: <Badge variant="secondary">{events.find((e) => e.id === eventId)?.status.toLowerCase()}</Badge>{" · "}{formatDate(events.find((e) => e.id === eventId)!.startDate)}</div>)}
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {PROMOTION_TIERS.map((t) => {
                  const Icon = TIER_ICON[t.id];
                  const active = tierId === t.id;
                  return (
                    <button key={t.id} type="button" onClick={() => setTierId(t.id)} className={cn("relative flex flex-col rounded-2xl border p-4 text-left transition-all", active ? "border-transparent bg-card" : "border-border bg-card hover:border-primary/40 hover:bg-primary/5")} style={active ? { boxShadow: `inset 0 0 0 2px ${t.color}, 0 0 20px ${t.color}40` } : undefined}>
                      <div className="flex items-center justify-between"><span className="flex size-8 items-center justify-center rounded-lg text-white" style={{ backgroundColor: t.color, boxShadow: `0 0 14px ${t.color}66` }}><Icon className="size-4" /></span>{active && <CheckCircle2 className="size-4" style={{ color: t.color }} />}</div>
                      <div className="mt-2 text-sm font-bold">{t.name}</div>
                      <div className="flex items-baseline gap-1"><span className="text-lg font-extrabold" style={{ color: t.color }}>{formatINRPlain(t.priceInr)}</span><span className="text-[10px] uppercase tracking-wider text-muted-foreground">/ {t.durationDays} days</span></div>
                      <p className="mt-1 text-xs text-muted-foreground">{t.blurb}</p>
                    </button>
                  );
                })}
              </div>
              <div className="festsync-card p-5">
                <div className="flex items-center justify-between">
                  <div><div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">You selected</div><div className="mt-1 text-base font-bold">{selectedTier.name} promotion</div><div className="text-xs text-muted-foreground">{selectedTier.durationDays} days of featured placement</div></div>
                  <div className="text-right"><div className="text-2xl font-extrabold neon-text-gradient">{formatINR(selectedTier.priceInr)}</div><div className="text-[10px] uppercase tracking-wider text-muted-foreground">one-time</div></div>
                </div>
                <Button className="mt-4 w-full festsync-cta border-0" size="lg" onClick={openCheckout} disabled={!eventId}><Megaphone className="size-4" />Continue to checkout</Button>
              </div>
            </div>
            <aside className="festsync-card p-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Your active promotions</h3>
              {activePromos.length === 0 ? (<p className="mt-3 text-xs text-muted-foreground">No active promotions yet.</p>) : (
                <div className="mt-3 space-y-3">
                  {activePromos.map((p) => {
                    const tier = PROMOTION_TIERS.find((t) => t.id === p.tier);
                    return (<div key={p.id} className="rounded-lg border border-border p-3"><div className="flex items-center justify-between"><span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white" style={{ backgroundColor: tier?.color ?? "#6C19F8" }}>{p.tier.toLowerCase()}</span><span className="text-xs font-semibold">{formatINRPlain(p.amountPaidInr)}</span></div><div className="mt-1.5 text-sm font-semibold">{p.eventTitle}</div><div className="text-xs text-muted-foreground">{formatDate(p.startAt)} → {formatDate(p.endAt)}</div></div>);
                  })}
                </div>
              )}
            </aside>
          </div>
        )}
      </section>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{result?.ok ? "Promotion activated!" : "Complete your purchase"}</DialogTitle>
            <DialogDescription>{result?.ok ? "Your event is now featured on FestSync." : "Review your order and complete payment to activate the promotion."}</DialogDescription>
          </DialogHeader>
          {!result && (<div className="space-y-4"><div className="rounded-lg border border-border bg-card p-4"><div className="text-sm font-bold">{events.find((e) => e.id === eventId)?.title}</div><div className="mt-3 space-y-1 text-sm"><div className="flex justify-between"><span className="text-muted-foreground">Tier</span><span className="font-medium">{selectedTier.name}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Duration</span><span className="font-medium">{selectedTier.durationDays} days</span></div><div className="mt-2 flex justify-between border-t border-border pt-2 font-bold"><span>Total payable</span><span className="text-cyan-300">{formatINRPlain(selectedTier.priceInr)}</span></div></div></div><div className="flex items-center gap-2 text-xs text-muted-foreground"><Lock className="size-3.5" />Secured payment — your card details are never stored.</div><Button onClick={confirm} disabled={loading} className="w-full festsync-cta border-0" size="lg">{loading ? (<><Loader2 className="size-4 animate-spin" /> Processing…</>) : (<>Pay {formatINR(selectedTier.priceInr)}</>)}</Button></div>)}
          {result?.ok && (<div className="space-y-4"><div className="flex flex-col items-center text-center"><span className="festsync-gradient flex size-12 items-center justify-center rounded-full text-white neon-glow-indigo"><CheckCircle2 className="size-6" /></span><h3 className="mt-3 text-lg font-extrabold">{result.tierName} is live!</h3><p className="text-sm text-muted-foreground">“{result.eventTitle}” is now featured across FestSync.</p></div><Button className="w-full festsync-outline" variant="outline" onClick={() => setOpen(false)}>Done</Button></div>)}
          {result && !result.ok && (<div className="space-y-3"><div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{result.error}</div><Button className="w-full" variant="outline" onClick={() => setResult(null)}>Try again</Button></div>)}
        </DialogContent>
      </Dialog>
    </div>
  );
}