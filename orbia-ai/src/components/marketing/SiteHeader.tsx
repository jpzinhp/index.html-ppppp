"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/#plataforma", label: "Plataforma" },
  { href: "/#ferramentas", label: "Ferramentas" },
  { href: "/#como-funciona", label: "Como funciona" },
  { href: "/planos", label: "Planos" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={cn("sticky top-0 z-50 pt-[var(--sat)] transition-colors", scrolled || open ? "glass border-b border-line" : "border-b border-transparent")}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex" aria-label="Principal">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm text-muted transition hover:text-fg">{l.label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Link href="/login" className={buttonClass("ghost", "sm")}>Entrar</Link>
          <Link href="/cadastro" className={buttonClass("primary", "sm")}>Começar grátis</Link>
        </div>
        <button className="flex h-10 w-10 items-center justify-center rounded-xl text-fg md:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-line px-4 pb-5 md:hidden animate-fade-in">
          <nav className="flex flex-col py-2" aria-label="Principal (mobile)">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 text-[15px] text-fg">{l.label}</Link>
            ))}
          </nav>
          <div className="grid grid-cols-2 gap-2">
            <Link href="/login" className={buttonClass("secondary")}>Entrar</Link>
            <Link href="/cadastro" className={buttonClass("primary")}>Começar grátis</Link>
          </div>
        </div>
      )}
    </header>
  );
}
