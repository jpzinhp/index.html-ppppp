import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip">
      <div className="grid-bg pointer-events-none absolute inset-0 -z-10 opacity-60" />
      <div className="pointer-events-none absolute left-1/2 top-[-200px] -z-10 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-violet/20 blur-[120px]" />
      <header className="flex h-16 items-center justify-between px-5 pt-[var(--sat)] sm:px-8">
        <Logo />
        <Link href="/" className="text-sm text-muted hover:text-fg">
          Voltar ao site
        </Link>
      </header>
      <main id="conteudo" className="flex flex-1 items-start justify-center px-4 pb-12 pt-6 sm:items-center sm:pt-0">
        <div className="w-full max-w-[420px] animate-fade-up">{children}</div>
      </main>
    </div>
  );
}
