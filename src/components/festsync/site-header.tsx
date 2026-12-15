"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { LayoutDashboard, LogOut, Menu, ShieldCheck, Ticket, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CitySelector } from "@/components/festsync/city-selector";
import { Logo, LogoMark } from "@/components/festsync/logo";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/calendar", label: "Calendar" },
  { href: "/discover", label: "Discover" },
];

function initials(name?: string | null) {
  if (!name) return "FS";
  return name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();
}

export function SiteHeader() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const role = session?.user?.role;
  const dashboardHref = role === "ADMIN" ? "/admin" : "/dashboard";

  return (
    <>
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="fs-top-accent" aria-hidden />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2" aria-label="FestSync home">
          <LogoMark className="size-12" />
          <span className="text-xl font-extrabold tracking-tight">
            <span className="text-foreground">Fest</span><span className="neon-text-gradient">Sync</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navLinks.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href}
                className={cn("rounded-md px-3 py-2 text-sm font-medium transition-colors", active ? "text-cyan-300" : "text-muted-foreground hover:text-foreground")}
              >{l.label}</Link>
            );
          })}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <CitySelector compact />
          {status === "loading" ? null : !session ? (
            <>
              <Button asChild variant="ghost" size="sm"><Link href="/login">Log in</Link></Button>
              <Button asChild size="sm" className="festsync-cta border-0"><Link href="/signup">Sign up free</Link></Button>
            </>
          ) : (
            <>
              <Button asChild variant="outline" size="sm" className="festsync-outline">
                <Link href={dashboardHref}>
                  {role === "ADMIN" ? <ShieldCheck className="size-4" /> : <LayoutDashboard className="size-4" />}
                  {role === "ADMIN" ? "Admin" : "Dashboard"}
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-full border border-border bg-card p-1 pr-2 text-sm font-medium transition-colors hover:border-primary/50">
                    <Avatar className="size-7"><AvatarFallback className="bg-primary/15 text-xs font-bold text-cyan-300">{initials(session.user?.name)}</AvatarFallback></Avatar>
                    <span className="hidden max-w-[8rem] truncate lg:inline">{session.user?.name}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="flex flex-col">
                    <span>{session.user?.name}</span>
                    <span className="text-xs font-normal text-muted-foreground">{session.user?.email}</span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild><Link href={dashboardHref}><LayoutDashboard className="size-4" />{role === "ADMIN" ? "Admin panel" : "Dashboard"}</Link></DropdownMenuItem>
                  {role !== "ADMIN" && <DropdownMenuItem asChild><Link href="/dashboard?tab=tickets"><Ticket className="size-4" />My Tickets</Link></DropdownMenuItem>}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/" })} className="text-destructive focus:text-destructive"><LogOut className="size-4" />Log out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <CitySelector compact />
          <button className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-card" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="size-5" /></button>
        </div>
      </div>
    </header>
    {open && (
      <div className="fixed inset-0 z-50 md:hidden">
        <div className="absolute inset-0 bg-background/70 backdrop-blur-sm" onClick={() => setOpen(false)} aria-hidden />
        <div className="absolute right-0 top-0 flex h-full w-72 max-w-[85vw] flex-col border-l border-border bg-card p-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <Logo className="text-lg" />
            <button className="inline-flex size-9 items-center justify-center rounded-md border border-border" onClick={() => setOpen(false)} aria-label="Close menu"><X className="size-5" /></button>
          </div>
          <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
                className={cn("rounded-md px-3 py-2.5 text-sm font-medium transition-colors", (l.href === "/" ? pathname === "/" : pathname.startsWith(l.href)) ? "bg-primary/10 text-cyan-300" : "text-muted-foreground hover:bg-accent")}
              >{l.label}</Link>
            ))}
          </nav>
          <div className="neon-divider my-4" />
          {status === "loading" ? null : !session ? (
            <div className="flex flex-col gap-2">
              <Button asChild variant="outline" className="festsync-outline"><Link href="/login" onClick={() => setOpen(false)}>Log in</Link></Button>
              <Button asChild className="festsync-cta border-0"><Link href="/signup" onClick={() => setOpen(false)}>Sign up free</Link></Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Button asChild variant="outline" className="festsync-outline"><Link href={dashboardHref} onClick={() => setOpen(false)}>{role === "ADMIN" ? "Admin panel" : "Dashboard"}</Link></Button>
              {role !== "ADMIN" && <Button asChild variant="ghost" className="justify-start"><Link href="/dashboard?tab=tickets" onClick={() => setOpen(false)}><Ticket className="size-4" />My Tickets</Link></Button>}
              <Button variant="ghost" className="justify-start text-destructive" onClick={() => { setOpen(false); signOut({ callbackUrl: "/" }); }}><LogOut className="size-4" />Log out</Button>
            </div>
          )}
        </div>
      </div>
    )}
    </>
  );
}