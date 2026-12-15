import { TrendingUp, Users, Calendar, Ticket } from "lucide-react";
import { ALL_CITIES } from "@/lib/cities";

export type LiveStats = { eventsLive: number; citiesCovered: number; registrationsThisMonth: number; organizersOnboarded: number };

export function LiveStatsStrip({ stats }: { stats: LiveStats }) {
  const cards = [
    { icon: Calendar, label: "Events live", value: stats.eventsLive.toLocaleString("en-IN"), sub: `${stats.citiesCovered} cities active` },
    { icon: Ticket, label: "Registrations this month", value: stats.registrationsThisMonth.toLocaleString("en-IN"), sub: "and counting" },
    { icon: Users, label: "Organisers onboarded", value: stats.organizersOnboarded.toLocaleString("en-IN"), sub: "across India" },
    { icon: TrendingUp, label: "Cities covered", value: String(ALL_CITIES.length), sub: "Delhi to Guwahati" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="festsync-card group p-4 transition-colors hover:border-primary/40">
          <div className="flex items-center gap-2 text-muted-foreground">
            <c.icon className="size-4 text-cyan-400" />
            <span className="text-xs font-medium uppercase tracking-wider">{c.label}</span>
          </div>
          <div className="mt-1 text-2xl font-extrabold neon-text-gradient">{c.value}</div>
          <div className="text-xs text-muted-foreground">{c.sub}</div>
        </div>
      ))}
    </div>
  );
}