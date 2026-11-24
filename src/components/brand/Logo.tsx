import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden="true">
      <defs>
        <linearGradient id="lm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--electric-glow)" />
          <stop offset="1" stopColor="var(--electric)" />
        </linearGradient>
      </defs>
      <path d="M16 2 29 9.5v13L16 30 3 22.5v-13Z" fill="url(#lm)" />
      <path d="M16 2v28M3 9.5l13 7.5 13-7.5" stroke="var(--navy)" strokeOpacity=".45" strokeWidth="1.5" fill="none" />
      <path d="M9 13h3M9 17h5M9 21h3" stroke="var(--primary-foreground)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className={cn("font-display text-lg font-semibold tracking-tight", inverted ? "text-sidebar-accent-foreground" : "text-foreground")}>
        3D <span className="text-primary">Manager</span>
      </span>
    </div>
  );
}
