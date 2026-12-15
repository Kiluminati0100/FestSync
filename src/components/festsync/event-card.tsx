import Link from "next/link";
import { Calendar, MapPin, Ticket, Sparkles } from "lucide-react";
import { formatDate, formatINR, formatTime } from "@/lib/format";

type EventCardProps = {
  id: string; title: string; slug: string; coverImageUrl: string;
  city: string; venue: string; startDate: Date | string;
  category: { name: string; color: string } | null;
  ticketType: string; tiers: { priceInr: number }[];
  featured?: boolean; sponsored?: boolean;
};

export function EventCard({ title, slug, coverImageUrl, city, venue, startDate, category, ticketType, tiers, featured, sponsored }: EventCardProps) {
  const minPrice = tiers.length ? Math.min(...tiers.map((t) => t.priceInr)) : 0;
  const priceLabel = ticketType === "FREE" || minPrice === 0 ? "Free" : `From ${formatINR(minPrice)}`;
  return (
    <Link href={`/events/${slug}`} className="festsync-card festsync-card-hover group block overflow-hidden">
      <div className="relative aspect-[16/10] overflow-hidden rounded-t-xl">
        <img src={coverImageUrl} alt={title} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {category && (
            <span className="rounded-full px-2.5 py-1 text-xs font-semibold text-white shadow" style={{ backgroundColor: category.color, boxShadow: `0 0 14px ${category.color}66` }}>{category.name}</span>
          )}
          {sponsored && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300 backdrop-blur"><Sparkles className="size-2.5" />Sponsored</span>
          )}
        </div>
        <div className="absolute bottom-3 right-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">{priceLabel}</div>
      </div>
      <div className="p-4">
        <h3 className="line-clamp-2 text-base font-bold">{title}</h3>
        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <Calendar className="size-3.5 text-cyan-400" /><span>{formatDate(startDate)}</span><span className="text-border">·</span><span>{formatTime(startDate)}</span>
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <MapPin className="size-3.5 text-cyan-400" /><span className="truncate">{venue}, {city}</span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground"><Ticket className="size-3.5" />{ticketType === "FREE" ? "Free entry" : "Paid tickets"}</span>
          <span className="text-xs font-semibold text-cyan-300 transition-colors group-hover:text-cyan-200">View details →</span>
        </div>
      </div>
    </Link>
  );
}