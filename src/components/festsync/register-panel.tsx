"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Ticket, Loader2, CheckCircle2, ShieldCheck, Users, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatINR, formatINRPlain } from "@/lib/format";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type Tier = { id: string; name: string; priceInr: number; capacity: number; sold: number };

type RegisterPanelProps = { eventId: string; eventTitle: string; ticketType: "FREE" | "PAID"; tiers: Tier[]; capacity: number; totalSold: number; minTickets: number; maxTickets: number; feePercent: number };

export function RegisterPanel({ eventId, eventTitle, ticketType, tiers, capacity, totalSold, minTickets, maxTickets }: RegisterPanelProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  const [selectedTierId, setSelectedTierId] = useState<string>(tiers[0]?.id ?? "");
  const [qty, setQty] = useState<number>(minTickets);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ ok: true; referenceCode: string; amount: number } | { ok: false; error: string } | null>(null);

  const tier = tiers.find((t) => t.id === selectedTierId) ?? tiers[0];
  const subtotal = tier ? tier.priceInr * qty : 0;
  const soldOut = tier ? tier.sold >= tier.capacity : false;
  const seatsLeft = tier ? Math.max(0, tier.capacity - tier.sold) : 0;

  function requireAuthThenOpen() {
    if (status === "loading") return;
    if (!session) { toast({ title: "Please log in to register", description: "You need a free FestSync account to grab a ticket." }); router.push(`/login?callbackUrl=/events/${eventId}`); return; }
    setOpen(true);
  }

  async function submit() {
    if (!tier) return;
    setLoading(true); setResult(null);
    try {
      const res = await fetch(`/api/events/${eventId}/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tierId: tier.id, quantity: qty }) });
      const data = await res.json();
      if (!res.ok) { setResult({ ok: false, error: data?.error ?? "Registration failed" }); return; }
      setResult({ ok: true, referenceCode: data.referenceCode, amount: data.amountPaidInr });
      toast({ title: "Registered!", description: `Reference code: ${data.referenceCode}` });
    } catch (e: any) { setResult({ ok: false, error: e?.message ?? "Network error" }); }
    finally { setLoading(false); }
  }

  return (
    <div className="festsync-card sticky top-20 p-5">
      <div className="flex items-center justify-between"><h3 className="text-base font-bold">Tickets</h3><span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Users className="size-3.5" />{totalSold}/{capacity} registered</span></div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-pink-500" style={{ width: `${Math.min(100, Math.round((totalSold / capacity) * 100))}%` }} /></div>
      {tiers.length === 0 ? (<p className="mt-4 text-sm text-muted-foreground">No ticket tiers available for this event.</p>) : (
        <div className="mt-4 space-y-2">
          {tiers.map((t) => {
            const left = t.capacity - t.sold;
            const isSoldOut = left <= 0;
            return (
              <button key={t.id} onClick={() => setSelectedTierId(t.id)} disabled={isSoldOut} className={cn("flex w-full items-center justify-between rounded-xl border p-3 text-left transition-colors", selectedTierId === t.id ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/40 hover:bg-primary/5", isSoldOut && "opacity-50")}>
                <div><div className="text-sm font-bold">{t.name}</div><div className="text-xs text-muted-foreground">{isSoldOut ? "Sold out" : `${left} of ${t.capacity} left`}</div></div>
                <div className="text-right"><div className="text-sm font-extrabold">{t.priceInr === 0 ? "Free" : formatINRPlain(t.priceInr)}</div><div className="text-[10px] uppercase tracking-wider text-muted-foreground">per ticket</div></div>
              </button>
            );
          })}
        </div>
      )}
      <div className="mt-4 space-y-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Quantity</label>
          <Select value={String(qty)} onValueChange={(v) => setQty(Number(v))} disabled={!tier || soldOut}><SelectTrigger className="mt-1 w-full"><SelectValue placeholder="Select quantity" /></SelectTrigger><SelectContent>{Array.from({ length: Math.max(0, Math.min(maxTickets, seatsLeft || maxTickets) - minTickets + 1) }, (_, i) => i + minTickets).map((n) => (<SelectItem key={n} value={String(n)}>{n} {n === 1 ? "ticket" : "tickets"}</SelectItem>))}</SelectContent></Select>
        </div>
        {tier && (<div className="rounded-lg border border-border bg-secondary/20 p-3 text-sm"><div className="flex justify-between border-b border-border pb-2"><span className="text-muted-foreground">{tier.name} × {qty}</span><span>{formatINRPlain(subtotal)}</span></div><div className="mt-2 flex justify-between font-bold"><span>Total payable</span><span className="text-cyan-300">{subtotal === 0 ? "Free" : formatINRPlain(subtotal)}</span></div></div>)}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><Button className="mt-4 w-full festsync-cta border-0" size="lg" disabled={!tier || soldOut || tiers.length === 0} onClick={requireAuthThenOpen}><Ticket className="size-4" />{ticketType === "FREE" || (tier && tier.priceInr === 0) ? "Register free" : "Proceed to checkout"}</Button></DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{result?.ok ? "You're registered!" : "Complete your registration"}</DialogTitle>
            <DialogDescription>{result?.ok ? "Your ticket is confirmed. Show the reference code at the venue." : "Review your order and complete payment to confirm your registration."}</DialogDescription>
          </DialogHeader>
          {!result && (<div className="space-y-4"><div className="rounded-lg border border-border bg-card p-4"><div className="text-sm font-bold">{eventTitle}</div><div className="mt-3 space-y-1 text-sm"><div className="flex justify-between"><span className="text-muted-foreground">Tier</span><span className="font-medium">{tier?.name}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Quantity</span><span className="font-medium">{qty}</span></div><div className="flex justify-between"><span className="text-muted-foreground">{tier?.name} × {qty}</span><span>{formatINRPlain(subtotal)}</span></div><div className="mt-2 flex justify-between border-t border-border pt-2 font-bold"><span>Total payable</span><span className="text-cyan-300">{subtotal === 0 ? "Free" : formatINRPlain(subtotal)}</span></div></div></div><div className="flex items-center gap-2 text-xs text-muted-foreground"><Lock className="size-3.5" />Secured payment — your card details are never stored.</div><Button onClick={submit} disabled={loading} className="w-full festsync-cta border-0" size="lg">{loading ? (<><Loader2 className="size-4 animate-spin" /> Processing payment…</>) : subtotal === 0 ? "Confirm registration" : (<>Pay {formatINR(subtotal)}</>)}</Button></div>)}
          {result?.ok && (<div className="space-y-4"><div className="flex flex-col items-center text-center"><span className="festsync-gradient flex size-12 items-center justify-center rounded-full text-white neon-glow-indigo"><CheckCircle2 className="size-6" /></span><h3 className="mt-3 text-lg font-extrabold">You are in!</h3><p className="text-sm text-muted-foreground">Your ticket for <span className="font-semibold text-foreground">{eventTitle}</span> is confirmed.</p></div><div className="rounded-lg border border-dashed border-cyan-400/40 bg-cyan-400/5 p-4 text-center"><div className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">Reference code</div><div className="mt-1 text-2xl font-extrabold tracking-wider text-cyan-300">{result.referenceCode}</div>{result.amount > 0 && (<div className="mt-2 text-xs text-muted-foreground">Payment successful — {formatINRPlain(result.amount)}</div>)}</div><div className="flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-3.5" />Find this ticket in your dashboard under “My Tickets”.</div><Button className="w-full festsync-outline" variant="outline" onClick={() => { setOpen(false); router.push("/dashboard?tab=tickets"); }}>Go to My Tickets</Button></div>)}
          {result && !result.ok && (<div className="space-y-3"><div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{result.error}</div><Button className="w-full" variant="outline" onClick={() => setResult(null)}>Try again</Button></div>)}
        </DialogContent>
      </Dialog>
    </div>
  );
}