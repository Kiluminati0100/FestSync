"use client";
import { useState } from "react";
import Link from "next/link";
import { Loader2, CheckCircle2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { formatDateShort, formatINRPlain } from "@/lib/format";

type Row = { id: string; referenceCode: string; quantity: number; amountPaidInr: number; platformFeeInr: number; paymentStatus: string; payoutMarked: boolean; createdAt: string; eventTitle: string; eventSlug: string; organizerName: string; organizerEmail: string; attendeeName: string };

export function AdminPayoutsTable({ rows }: { rows: Row[] }) {
  const { toast } = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  async function toggle(row: Row) {
    setBusy(row.id);
    try {
      const res = await fetch(`/api/admin/payouts/${row.id}`, { method: "PATCH" });
      const data = await res.json();
      if (!res.ok) { toast({ title: "Failed", description: data?.error ?? "Unknown error", variant: "destructive" }); return; }
      toast({ title: data.payoutMarked ? "Payout marked" : "Payout unmarked", description: row.referenceCode });
      window.location.reload();
    } catch (e: any) { toast({ title: "Failed", description: e?.message ?? "Unknown error", variant: "destructive" }); }
    finally { setBusy(null); }
  }

  const totalGross = rows.reduce((s, r) => s + r.amountPaidInr, 0);
  const totalFee = rows.reduce((s, r) => s + r.platformFeeInr, 0);
  const totalNet = totalGross - totalFee;
  const settledNet = rows.filter((r) => r.payoutMarked).reduce((s, r) => s + r.amountPaidInr - r.platformFeeInr, 0);
  const pendingNet = totalNet - settledNet;

  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="festsync-card p-4"><div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Gross GMV</div><div className="mt-1 text-xl font-extrabold">{formatINRPlain(totalGross)}</div></div>
        <div className="festsync-card p-4"><div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Platform fee</div><div className="mt-1 text-xl font-extrabold">− {formatINRPlain(totalFee)}</div></div>
        <div className="festsync-card p-4 ring-1 ring-inset ring-primary/20"><div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Net payable</div><div className="mt-1 text-xl font-extrabold text-primary">{formatINRPlain(totalNet)}</div></div>
        <div className="festsync-card p-4"><div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Settled</div><div className="mt-1 text-xl font-extrabold">{formatINRPlain(settledNet)}</div><div className="text-[10px] text-muted-foreground">pending {formatINRPlain(pendingNet)}</div></div>
      </div>
      <div className="festsync-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/40 text-left text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="px-4 py-3 font-semibold">Reference</th><th className="px-4 py-3 font-semibold">Event / Organiser</th><th className="px-4 py-3 font-semibold">Attendee</th><th className="px-4 py-3 font-semibold">Gross</th><th className="px-4 py-3 font-semibold">Fee</th><th className="px-4 py-3 font-semibold">Net</th><th className="px-4 py-3 font-semibold">Booked</th><th className="px-4 py-3 font-semibold">Payout</th><th className="px-4 py-3"></th></tr></thead>
            <tbody className="divide-y divide-border">
              {rows.length === 0 ? (<tr><td colSpan={9} className="px-4 py-8 text-center text-sm text-muted-foreground">No paid registrations yet.</td></tr>) : (
                rows.map((r) => {
                  const net = r.amountPaidInr - r.platformFeeInr;
                  return (
                    <tr key={r.id} className="hover:bg-accent/30">
                      <td className="px-4 py-3 font-mono text-xs">{r.referenceCode}</td>
                      <td className="px-4 py-3"><Link href={`/events/${r.eventSlug}`} className="font-semibold hover:text-primary">{r.eventTitle}</Link><div className="text-xs text-muted-foreground">{r.organizerName} · {r.organizerEmail}</div></td>
                      <td className="px-4 py-3"><div className="font-medium">{r.attendeeName}</div><div className="text-xs text-muted-foreground">{r.quantity} tickets</div></td>
                      <td className="px-4 py-3 font-semibold">{formatINRPlain(r.amountPaidInr)}</td>
                      <td className="px-4 py-3 text-muted-foreground">− {formatINRPlain(r.platformFeeInr)}</td>
                      <td className="px-4 py-3 font-semibold text-primary">{formatINRPlain(net)}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground">{formatDateShort(r.createdAt)}</td>
                      <td className="px-4 py-3">{r.payoutMarked ? <Badge variant="secondary" className="bg-emerald-100 text-emerald-800">Paid</Badge> : <Badge variant="secondary">Pending</Badge>}</td>
                      <td className="px-4 py-3 text-right">{r.paymentStatus === "FREE" ? <span className="text-xs text-muted-foreground">—</span> : <Button size="sm" variant={r.payoutMarked ? "outline" : "ghost"} disabled={busy === r.id} onClick={() => toggle(r)}>{busy === r.id ? <Loader2 className="size-3.5 animate-spin" /> : r.payoutMarked ? <><RotateCcw className="size-3.5" />Unmark</> : <><CheckCircle2 className="size-3.5" />Mark paid</>}</Button>}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}