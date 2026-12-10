export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6" aria-busy="true" aria-label="Carregando">
      <div className="h-8 w-56 rounded-lg bg-white/[0.05] animate-pulse-soft" />
      <div className="mt-3 h-4 w-80 max-w-full rounded bg-white/[0.04] animate-pulse-soft" />
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl border border-line bg-surface/50 animate-pulse-soft" style={{ animationDelay: `${i * 0.1}s` }} />
        ))}
      </div>
    </div>
  );
}
