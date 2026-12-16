"use client";
import { useState } from "react";
import Link from "next/link";
import { Search, CheckCircle2, Flag, Trash2, XCircle, Loader2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { formatDateShort } from "@/lib/format";

type EventRow = { id: string; title: string; slug: string; status: string; city: string; startDate: string; createdAt: string; organizerName: string; organizerEmail: string; categoryName: string };

export function AdminEventsTable({ events }: { events: EventRow[] }) {
  const { toast } = useToast();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("ALL");
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = events.filter((e) => {
    if (status !== "ALL" && e.status !== status) return false;
    if (q) { const s = q.toLowerCase(); return e.title.toLowerCase().includes(s) || e.organizerName.toLowerCase().includes(s) || e.organizerEmail.toLowerCase().includes(s) || e.city.toLowerCase().includes(s); }
    return true;
  });

  async function setStatusAction(id: string, newStatus: string, label: string) {
    setBusy(id);
    try {
      const res = await fetch(`/api/admin/events/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: newStatus }) });
      const data = await res.json();
      if (!res.ok) { toast({ title: "Failed", description: data?.error ?? "Unknown error", variant: "destructive" }); return; }
      toast({ title: `Event ${label}` }); window.location.reload();
    } catch (e: any) { toast({ title: "Failed", description: e?.message ?? "Unknown error", variant: "destructive" }); }
    finally { setBusy(null); }
  }

  async function deleteEvent(id: string) {
    setBusy(id);
    try {
      const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) { toast({ title: "Failed", description: data?.error ?? "Unknown error", variant: "destructive" }); return; }
      toast({ title: "Event deleted" }); window.location.reload();
    } catch (e: any) { toast({ title: "Failed", description: e?.message ?? "Unknown error", variant: "destructive" }); }
    finally { setBusy(null); }
  }

  return (
    <div>
      <div className="festsync-card mb-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Search by title, organiser, city…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" /></div>
        <Select value={status} onValueChange={setStatus}><SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="Status" /></SelectTrigger><SelectContent><SelectItem value="ALL">All statuses</SelectItem><SelectItem value="PENDING">Pending</SelectItem><SelectItem value="APPROVED">Approved</SelectItem><SelectItem value="FLAGGED">Flagged</SelectItem><SelectItem value="CANCELLED">Cancelled</SelectItem></SelectContent></Select>
      </div>
      <div className="festsync-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/40 text-left text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="px-4 py-3 font-semibold">Event</th><th className="px-4 py-3 font-semibold">Organiser</th><th className="px-4 py-3 font-semibold">City</th><th className="px-4 py-3 font-semibold">Date</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">Actions</th></tr></thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 ? (<tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">No events match your filters.</td></tr>) : (
                filtered.map((e) => (
                  <tr key={e.id} className="hover:bg-accent/30">
                    <td className="px-4 py-3"><Link href={`/events/${e.slug}`} className="font-semibold hover:text-primary">{e.title}</Link><div className="text-xs text-muted-foreground">{e.categoryName} · posted {formatDateShort(e.createdAt)}</div></td>
                    <td className="px-4 py-3"><div className="font-medium">{e.organizerName}</div><div className="text-xs text-muted-foreground">{e.organizerEmail}</div></td>
                    <td className="px-4 py-3">{e.city}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground">{formatDateShort(e.startDate)}</td>
                    <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${e.status === "APPROVED" ? "bg-emerald-100 text-emerald-800" : e.status === "PENDING" ? "bg-amber-100 text-amber-800" : e.status === "FLAGGED" ? "bg-rose-100 text-rose-800" : "bg-slate-200 text-slate-700"}`}>{e.status.toLowerCase()}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1">
                        <Button size="sm" variant="ghost" className="h-8 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800" disabled={busy === e.id || e.status === "APPROVED"} onClick={() => setStatusAction(e.id, "APPROVED", "approved")}>{busy === e.id ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle2 className="size-3.5" />}Approve</Button>
                        <Button size="sm" variant="ghost" className="h-8 text-amber-700 hover:bg-amber-50 hover:text-amber-800" disabled={busy === e.id || e.status === "FLAGGED"} onClick={() => setStatusAction(e.id, "FLAGGED", "flagged")}><Flag className="size-3.5" />Flag</Button>
                        <Button size="sm" variant="ghost" className="h-8 text-slate-600 hover:bg-slate-100" disabled={busy === e.id || e.status === "CANCELLED"} onClick={() => setStatusAction(e.id, "CANCELLED", "cancelled")}><XCircle className="size-3.5" />Cancel</Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild><Button size="sm" variant="ghost" className="h-8 text-destructive hover:bg-destructive/10" disabled={busy === e.id}><Trash2 className="size-3.5" />Delete</Button></AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader><AlertDialogTitle>Delete event?</AlertDialogTitle><AlertDialogDescription>This permanently removes “{e.title}” and all its tiers, registrations and promotions. This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
                            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => deleteEvent(e.id)} className="bg-destructive text-white hover:bg-destructive/90">Delete</AlertDialogAction></AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                        <Button asChild size="sm" variant="ghost" className="h-8"><Link href={`/events/${e.slug}`}><ExternalLink className="size-3.5" /></Link></Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}