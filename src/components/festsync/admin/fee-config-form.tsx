"use client";
import { useState } from "react";
import { Loader2, Save, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";

export function FeeConfigForm({ initialFee }: { initialFee: number }) {
  const { toast } = useToast();
  const [fee, setFee] = useState<number>(initialFee);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/fee", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ feePercent: fee }) });
      const data = await res.json();
      if (!res.ok) { toast({ title: "Save failed", description: data?.error ?? "Unknown error", variant: "destructive" }); return; }
      toast({ title: "Fee updated", description: `Platform fee is now ${data.feePercent}% (clamped 3–5%).` });
    } catch (e: any) { toast({ title: "Save failed", description: e?.message ?? "Unknown error", variant: "destructive" }); }
    finally { setSaving(false); }
  }

  return (
    <div className="festsync-card p-6">
      <div className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" /><h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Platform fee</h2></div>
      <p className="mt-1 text-xs text-muted-foreground">Applied on every paid ticket. Validated range: 3–5%.</p>
      <div className="mt-4 flex items-center gap-4">
        <div className="flex-1"><Slider min={3} max={5} step={0.5} value={[fee]} onValueChange={(v) => setFee(v[0])} /><div className="mt-2 flex justify-between text-xs text-muted-foreground"><span>3%</span><span>4%</span><span>5%</span></div></div>
        <div className="w-16 text-center"><div className="text-2xl font-extrabold text-primary">{fee}%</div><div className="text-[10px] uppercase tracking-wider text-muted-foreground">current</div></div>
        <Button onClick={save} disabled={saving} className="festsync-cta border-0">{saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}Save</Button>
      </div>
    </div>
  );
}