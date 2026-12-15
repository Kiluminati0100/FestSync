import Image from "next/image";
import { cn } from "@/lib/utils";

type LogoProps = { className?: string; variant?: "split" | "gradient" };

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image src="/logo.png" alt="FestSync" width={56} height={56} priority className={cn("size-11 object-contain", className)} />
  );
}

export function Logo({ className, variant = "split" }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image src="/logo.png" alt="FestSync" width={48} height={48} priority className="size-10 object-contain" />
      <span className="text-2xl font-extrabold tracking-tight leading-none">
        {variant === "split" ? (
          <><span className="text-foreground">Fest</span><span className="neon-text-gradient">Sync</span></>
        ) : (
          <span className="neon-text-gradient">FestSync</span>
        )}
      </span>
    </span>
  );
}