import { cn } from "@/lib/cn";

export function Avatar({ name, src, className }: { name: string; src?: string | null; className?: string }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" referrerPolicy="no-referrer" className={cn("h-9 w-9 rounded-full object-cover ring-1 ring-line-strong", className)} />
  ) : (
    <span className={cn("flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet to-[#3b82f6] text-xs font-semibold text-white", className)}>
      {initials || "O"}
    </span>
  );
}
