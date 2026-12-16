"use client";
import { useState } from "react";
 { Loader2, Search, Ban, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { formatDateShort } from "@/lib/format";

type UserRow = { id: string; name: string; email: string; role: string; city: string | null; college: string | null; banned: boolean; createdAt: string; _count: { registrations: number } };

export function AdminUsersTable({ users }: { users: UserRow[] }) {
  const { toast } = useToast();
  const [q, setQ] = useState("");
  const [role, setRole] = useState<string>("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = users.filter((u) => {
    if (role !== "ALL" && u.role !== role) return false;
    if (q) { const s = q.toLowerCase(); return u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s) || (u.college ?? "").toLowerCase().includes(s) || (u.city ?? "").toLowerCase().includes(s); }
    return true;
  });

  async function toggleBan(u: UserRow) {
    setUpdatingId(u.id);
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ banned: !u.banned }) });
      const data = await res.json();
      if (!res.ok) { toast({ title: "Failed", description: data?.error ?? "Unknown error", variant: "destructive" }); return; }
      toast({ title: u.banned ? "User unbanned" : "User banned", description: `${u.name} (${u.email})` });
      window.location.reload();
    } catch (e: any) { toast({ title: "Failed", description: e?.message ?? "Unknown error", variant: "destructive" }); }
    finally { setUpdatingId(null); }
  }

  return (
    <div>
      <div className="festsync-card mb-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Search by name, email, college, city…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" /></div>
        <Select value={role} onValueChange={setRole}><SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Role" /></SelectTrigger><SelectContent><SelectItem value="ALL">All roles</SelectItem><SelectItem value="GUEST">Guests</SelectItem><SelectItem value="ORGANIZER">Organisers</SelectItem><SelectItem value="ADMIN">Admins</SelectItem></SelectContent></Select>
      </div>
      <div className="festsync-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/40 text-left text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="px-4 py-3 font-semibold">User</th><th className="px-4 py-3 font-semibold">Role</th><th className="px-4 py-3 font-semibold">Location</th><th className="px-4 py-3 font-semibold">Regs</th><th className="px-4 py-3 font-semibold">Joined</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3"></th></tr></thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 ? (<tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-muted-foreground">No users match your filters.</td></tr>) : (
                filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-accent/30">
                    <td className="px-4 py-3"><div className="font-semibold">{u.name}</div><div className="text-xs text-muted-foreground">{u.email}</div></td>
                    <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${u.role === "ADMIN" ? "bg-pink-100 text-pink-700" : u.role === "ORGANIZER" ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-700"}`}>{u.role.toLowerCase()}</span></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{u.city ?? "—"}{u.college ? <div>{u.college}</div> : null}</td>
                    <td className="px-4 py-3">{u._count.registrations}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground">{formatDateShort(u.createdAt)}</td>
                    <td className="px-4 py-3">{u.banned ? <Badge variant="destructive">Banned</Badge> : <Badge variant="secondary" className="bg-emerald-100 text-emerald-800">Active</Badge>}</td>
                    <td className="px-4 py-3 text-right">{u.role === "ADMIN" ? <span className="text-xs text-muted-foreground">Protected</span> : <Button variant={u.banned ? "outline" : "ghost"} size="sm" onClick={() => toggleBan(u)} disabled={updatingId === u.id}>{updatingId === u.id ? <Loader2 className="size-3.5 animate-spin" /> : u.banned ? <><CircleCheck className="size-3.5" />Unban</> : <><Ban className="size-3.5" />Ban</>}</Button>}</td>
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