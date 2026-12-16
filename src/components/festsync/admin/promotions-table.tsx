"use client";
import { useState } from "react";
import Link from "next/link";
import { Loader2, Power, PowerOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { formatDateShort, formatINRPlain, PROMOTION_TIERS } from "@/lib/format";

type PromoRow = { id: string; tier: string; amountPaidInr: number; status: string; startAt: string; endAt: string; eventTitle: string; eventSlug: string; buyerName: string | null };

export function AdminPromotionsTable({ promos }: { promos: PromoRow[] }) {
  const { toast } = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  async function toggle(p: PromoRow) {
    setBusy(p.id);
    const next = p.status === "ACTIVE" ? "EXPIRED" : "ACTIVE";
    try {
      const res = await fetch(`/api/admin/promotions/${p.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next }) });
      const data = await res.json();
      if (!res.ok) { toast({ title: "Failed", description: data?.error ?? "Unknown error", variant: "destructive" }); return; }
      toast({ title: next === "ACTIVE" ? "Promotion reactivated" : "Promotion expired" });
      window.location.reload();
    } catch (e: any) { toast({ title: "Failed", description: e?.message ?? "Unknown error", variant: "destructive" }); }
    finally { setBusy(null); }
  }

  return (
    <div className="festsync-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-secondary/40 text-left text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="px-4 py-3 font-semibold">Event</th><th className="px-4 py-3 font-semibold">Tier</th><th className="px-4 py-3 font-semibold">Buyer</th><th className="px-4 py-3 font-semibold">Amount</th><th className="px-4 py-3 font-semibold">Window</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3"></th></tr></thead>
          <tbody className="divide-y divide-border">
            {promos.length === 0 ? (<tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-muted-foreground">No promotions sold yet.</td></tr>) : (
              promos.map((p) => {
                const tier = PROMOTION_TIERS.find((t) => t.id === p.tier);
                return (
                  <tr key={p.id} className="hover:bg-accent/30">
                    <td className="px-4 py-3"><Link href={`/events/${p.eventSlug}`} className="font-semibold hover:text-primary">{p.eventTitle}</Link></td>
                    <td className="px-4 py-3"><span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold text-white" style={{ backgroundColor: tier?.color ?? "#6C19F8" }}>{p.tier.toLowerCase()}</span></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{p.buyerName ?? "—"}</td>
                    <td className="px-4 py-3 font-semibold">{formatINRPlain(p.amountPaidInr)}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground">{formatDateShort(p.startAt)} → {formatDateShort(p.endAt)}</td>
                    <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${p.status === "ACTIVE" ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"}`}>{p.status.toLowerCase()}</span></td>
                    <td className="px-4 py-3 text-right"><Button size="sm" variant="ghost" disabled={busy === p.id} onClick={() => toggle(p)}>{busy === p.id ? <Loader2 className="size-3.5 animate-spin" /> : p.status === "ACTIVE" ? <><PowerOff className="size-3.5" />Expire</> : <><Power className="size-3.5" />Reactivate</>}</Button></td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}