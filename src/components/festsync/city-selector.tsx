"use client";
import { useSyncExternalStore, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { MapPin, ChevronDown, Check } from "lucide-react";
import { ALL_CITIES } from "@/lib/cities";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "festsync-city";
const EVENT = "festsync-city-changed";

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener(EVENT, callback); window.removeEventListener("storage", callback); };
}
function getSnapshot(): string {
  if (typeof window === "undefined") return "Bengaluru";
  return localStorage.getItem(STORAGE_KEY) || "Bengaluru";
}
function getServerSnapshot(): string { return "Bengaluru"; }

export function useStoredCity(): string {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
export function setStoredCity(city: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, city);
  window.dispatchEvent(new Event(EVENT));
}

export function CitySelector({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const city = useStoredCity();
  const [open, setOpen] = useState(false);
  function choose(c: string) {
    setStoredCity(c);
    setOpen(false);
    if (pathname === "/calendar" || pathname === "/discover") {
      const params = new URLSearchParams(window.location.search);
      params.set("city", c);
      router.replace(`${pathname}?${params.toString()}`);
    }
  }
  return (
    <div className="relative">
      <button onClick={() => setOpen((v) => !v)}
        className={cn("inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/50", compact && "px-2 py-1")}
        aria-label={`Selected city: ${city}. Click to change.`} aria-expanded={open}>
        <MapPin className="size-3.5 text-cyan-400" />
        <span className="max-w-[7rem] truncate">{city}</span>
        <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute right-0 z-50 mt-2 max-h-80 w-56 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-2xl festsync-scroll">
            <div className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Select your city</div>
            {ALL_CITIES.map((c) => (
              <button key={c} onClick={() => choose(c)}
                className={cn("flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-primary/15", c === city && "bg-primary/15 text-cyan-300")}>
                <span className="truncate">{c}</span>
                {c === city && <Check className="size-3.5 text-cyan-400" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}