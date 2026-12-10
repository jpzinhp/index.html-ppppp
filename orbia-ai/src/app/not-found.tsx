import Link from "next/link";
import { LogoMark } from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main id="conteudo" className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <LogoMark className="h-12 w-12 opacity-80" />
      <p className="mt-6 text-sm font-medium uppercase tracking-[0.16em] text-violet-soft">Erro 404</p>
      <h1 className="mt-2 text-3xl font-semibold text-white">Página fora de órbita</h1>
      <p className="mt-2 max-w-sm text-muted">Não encontramos o que você procurava. Ela pode ter sido removida ou você não tem acesso.</p>
      <div className="mt-8 flex gap-2">
        <Link href="/dashboard" className={buttonClass("primary")}>Ir para o início</Link>
        <Link href="/" className={buttonClass("outline")}>Site</Link>
      </div>
    </main>
  );
}
