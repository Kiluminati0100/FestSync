"use client";
import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { Chrome, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function GoogleButton({ redirectTo = "/dashboard", onError, className }: {
  redirectTo?: string;
  onError?: (msg: string) => void;
  className?: string;
}) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch("/api/google-status").then((r) => r.json()).then((d) => setEnabled(Boolean(d.googleEnabled))).catch(() => setEnabled(false));
  }, []);
  function onClick() {
    if (enabled) { setBusy(true); void signIn("google", { callbackUrl: redirectTo }); return; }
    onError?.("Google sign-in is not configured yet. Use email/password below.");
  }
  return (
    <button type="button" onClick={onClick} disabled={enabled === null || busy}
      className={cn("group relative flex w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-all hover:border-primary/40 hover:bg-primary/5", className)}>
      {busy ? <Loader2 className="size-4 animate-spin" /> : <Chrome className="size-4 text-cyan-400" />}
      Continue with Google
    </button>
  );
}