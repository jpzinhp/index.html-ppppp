import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted">Seu mundo. Uma inteligência. Crie, planeje, aprenda e desenvolva suas ideias em um único lugar.</p>
        </div>
        <div>
          <p className="mb-3 text-sm font-medium text-fg">Produto</p>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/#ferramentas" className="hover:text-fg">Ferramentas</Link></li>
            <li><Link href="/planos" className="hover:text-fg">Planos</Link></li>
            <li><Link href="/cadastro" className="hover:text-fg">Criar conta</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-medium text-fg">Legal</p>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/privacidade" className="hover:text-fg">Privacidade</Link></li>
            <li><Link href="/termos" className="hover:text-fg">Termos de uso</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-6 text-center text-xs text-subtle pb-safe">© {new Date().getFullYear()} ORBIA AI. Todos os direitos reservados.</div>
    </footer>
  );
}
