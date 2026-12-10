"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main id="conteudo" className="flex min-h-[70dvh] flex-col items-center justify-center px-6 text-center">
      <h1 className="text-2xl font-semibold text-white">Algo deu errado</h1>
      <p className="mt-2 max-w-sm text-muted">Ocorreu um erro inesperado. Tente novamente; se persistir, volte mais tarde.</p>
      {error.digest && <p className="mt-2 font-mono text-xs text-subtle">Código: {error.digest}</p>}
      <Button className="mt-6" onClick={reset}>Tentar novamente</Button>
    </main>
  );
}
