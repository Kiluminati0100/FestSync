import Link from "next/link";
import { LogoMark } from "@/components/festsync/logo";

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto border-t border-border bg-card/40">
      <div className="fs-top-accent" aria-hidden />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-5">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <LogoMark className="size-8" />
              <span className="text-xl font-extrabold tracking-tight">
                <span className="text-foreground">Fest</span><span className="neon-text-gradient">Sync</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">FestSync &mdash; One calendar. Every campus event.</p>
            <p className="mt-2 max-w-sm text-xs text-muted-foreground">India's campus event platform for college fests, hackathons, open mics, sports tournaments and workshops &mdash; live across every city.</p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/calendar" className="text-muted-foreground hover:text-foreground">Event calendar</Link></li>
              <li><Link href="/discover" className="text-muted-foreground hover:text-foreground">Discover by city</Link></li>
              <li><Link href="/#featured" className="text-muted-foreground hover:text-foreground">Featured events</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-foreground">How it works</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">For Organisers</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/signup" className="text-muted-foreground hover:text-foreground">Post an event</Link></li>
              <li><Link href="/dashboard/promote" className="text-muted-foreground hover:text-foreground">Promote your event</Link></li>
              <li><Link href="/login" className="text-muted-foreground hover:text-foreground">Organiser login</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-foreground">Organiser guide</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">For Students</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/signup" className="text-muted-foreground hover:text-foreground">Create account</Link></li>
              <li><Link href="/calendar" className="text-muted-foreground hover:text-foreground">Find events</Link></li>
              <li><Link href="/dashboard" className="text-muted-foreground hover:text-foreground">My tickets</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-foreground">Help &amp; support</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 grid gap-6 border-t border-border pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div><h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Legal</h4><ul className="mt-3 space-y-2 text-sm"><li><Link href="#" className="text-muted-foreground hover:text-foreground">Terms of service</Link></li><li><Link href="#" className="text-muted-foreground hover:text-foreground">Privacy policy</Link></li></ul></div>
          <div><h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Company</h4><ul className="mt-3 space-y-2 text-sm"><li><Link href="#" className="text-muted-foreground hover:text-foreground">About FestSync</Link></li><li><Link href="#" className="text-muted-foreground hover:text-foreground">Contact</Link></li></ul></div>
          <div><h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Connect</h4><ul className="mt-3 space-y-2 text-sm"><li><Link href="#" className="text-muted-foreground hover:text-foreground">Instagram</Link></li><li><Link href="#" className="text-muted-foreground hover:text-foreground">LinkedIn</Link></li></ul></div>
          <div><h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</h4><ul className="mt-3 space-y-2 text-sm"><li><Link href="#" className="text-muted-foreground hover:text-foreground">Platform status</Link></li></ul></div>
        </div>
        <div className="neon-divider my-8" />
        <div className="flex flex-col items-center justify-between gap-3 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {year} FestSync. Built for campus India.</p>
          <p>One calendar. Every campus event.</p>
        </div>
      </div>
    </footer>
  );
}