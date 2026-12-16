import { redirect } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { LayoutDashboard, Users, CalendarDays, Megaphone, Wallet, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/events", label: "Events", icon: CalendarDays },
  { href: "/admin/promotions", label: "Promotions", icon: Megaphone },
  { href: "/admin/payouts", label: "Payouts", icon: Wallet },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) { redirect("/login?callbackUrl=/admin&error=AdminOnly"); }
  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (!user || user.banned) { redirect("/login?error=Account"); }
  if (user.role !== "ADMIN") { redirect("/login?error=AdminOnly"); }
  return (
    <div className="min-h-screen bg-secondary/30">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <aside className="lg:w-60 lg:shrink-0">
          <div className="festsync-card p-4 lg:sticky lg:top-20">
            <div className="flex items-center gap-2">
              <span className="festsync-gradient flex size-8 items-center justify-center rounded-lg text-white"><ShieldCheck className="size-4" /></span>
              <div>
                <div className="text-sm font-extrabold leading-tight">Admin</div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Control center</div>
              </div>
            </div>
            <nav className="mt-4 flex flex-row gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="inline-flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"><n.icon className="size-4" />{n.label}</Link>
              ))}
            </nav>
            <div className="mt-4 border-t border-border pt-3"><Link href="/" className="text-xs text-muted-foreground hover:text-primary">← Back to site</Link></div>
          </div>
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}