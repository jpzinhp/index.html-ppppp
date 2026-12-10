export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-subtle">Última atualização: {updated}</p>
      <div className="prose-orbia mt-10 [&_h2]:mt-10">{children}</div>
    </article>
  );
}
