import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/cn";

export function LogoMark({ className }: { className?: string }) {
  // id único por instância: se um SVG com o gradiente estiver oculto (display:none),
  // outros que referenciem o mesmo id deixariam de renderizar.
  const gid = `orbia-g-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("h-7 w-7", className)}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c4b5fd" />
          <stop offset="0.55" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#5ee1ff" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="6.5" fill={`url(#${gid})`} />
      <ellipse cx="16" cy="16" rx="14" ry="6" fill="none" stroke={`url(#${gid})`} strokeWidth="1.6" transform="rotate(-28 16 16)" opacity="0.9" />
      <circle cx="28.2" cy="9.6" r="1.9" fill="#e9e3ff" />
    </svg>
  );
}

export function Logo({ href = "/", className, compact = false }: { href?: string; className?: string; compact?: boolean }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 font-semibold tracking-tight", className)} aria-label="ORBIA AI — início">
      <LogoMark />
      {!compact && (
        <span className="text-[15px] text-white">
          ORBIA <span className="text-violet-soft">AI</span>
        </span>
      )}
    </Link>
  );
}
