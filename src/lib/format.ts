export function formatINR(amount: number): string {
  if (amount === 0) return "Free";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}
export function formatINRPlain(amount: number): string {
  if (amount === 0) return "₹0";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}
export function formatDate(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(date);
}
export function formatDateShort(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(date);
}
export function formatTime(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }).format(date);
}
export function formatDateTime(d: Date | string): string {
  return `${formatDate(d)} · ${formatTime(d)}`;
}
export function isPast(d: Date | string): boolean {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.getTime() < Date.now();
}
export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
export function genReferenceCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "FS-";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}
export function classNames(...xs: (string | false | null | undefined)[]): string {
  return xs.filter(Boolean).join(" ");
}
export const PROMOTION_TIERS = [
  { id: "STANDARD", name: "Standard", priceInr: 199, durationDays: 7, blurb: "7 days featured — appears in the home Featured strip and a Sponsored badge on your event page.", color: "#22D3EE" },
  { id: "FEATURED", name: "Featured", priceInr: 399, durationDays: 14, blurb: "14 days featured + top-of-calendar placement + neon-glow border on your event card.", color: "#8B5CF6" },
  { id: "SPOTLIGHT", name: "Spotlight", priceInr: 999, durationDays: 30, blurb: "30 days featured + sticky top placement in /discover results for your city + home hero Spotlight rotation.", color: "#EC4899" },
] as const;
export const PROMOTION_TIER_ORDER: Record<string, number> = { SPOTLIGHT: 0, FEATURED: 1, STANDARD: 2 };
export type Role = "GUEST" | "ORGANIZER" | "ADMIN";