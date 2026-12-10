"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase, Clapperboard, Code2, Crown, FolderKanban, GraduationCap, History, LayoutDashboard, LogOut, Menu,
  MessagesSquare, Orbit, Palette, Plus, Settings, User, X,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/cn";
import { signOut } from "@/app/actions/auth";
import type { PlanId } from "@/lib/supabase/types";

const NAV = [
  { href: "/dashboard", label: "Início", icon: LayoutDashboard },
  { href: "/one", label: "ORBIA ONE", icon: Orbit, highlight: true },
  { href: "/chat", label: "Chat", icon: MessagesSquare },
];
const MODULES = [
  { href: "/studio", label: "Studio", icon: Palette },
  { href: "/builder", label: "Builder", icon: Code2 },
  { href: "/study", label: "Study", icon: GraduationCap },
  { href: "/business", label: "Business", icon: Briefcase },
  { href: "/media", label: "Media", icon: Clapperboard },
];
const LIBRARY = [
  { href: "/projetos", label: "Meus projetos", icon: FolderKanban },
  { href: "/historico", label: "Histórico", icon: History },
];

type ShellUser = { name: string; email: string | null; avatarUrl: string | null };
type Conversation = { id: string; title: string };

export function AppShell({
  user,
  plan,
  usage,
  conversations,
  children,
}: {
  user: ShellUser;
  plan: PlanId;
  usage: { used: number; limit: number | null };
  conversations: Conversation[];
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Fecha o menu mobile ao navegar (ajuste de estado durante a renderização).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const link = (item: { href: string; label: string; icon: React.ComponentType<{ className?: string }>; highlight?: boolean }) => {
    const Icon = item.icon;
    const active = isActive(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] transition-colors",
          active ? "bg-violet/15 text-white" : "text-muted hover:bg-white/[0.04] hover:text-fg",
        )}
      >
        <Icon className={cn("h-[18px] w-[18px] shrink-0", active ? "text-violet-soft" : item.highlight ? "text-violet-soft/80" : "")} />
        <span className="truncate">{item.label}</span>
        {item.highlight && !active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-soft animate-pulse-soft" />}
      </Link>
    );
  };

  const pct = usage.limit ? Math.min(100, Math.round((usage.used / usage.limit) * 100)) : 0;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-4">
        <Logo href="/dashboard" />
        <button className="rounded-lg p-2 text-muted hover:text-fg lg:hidden" onClick={() => setOpen(false)} aria-label="Fechar menu">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-3">
        <Link
          href="/chat"
          className="flex h-10 items-center justify-center gap-2 rounded-xl border border-violet/40 bg-violet/10 text-sm font-medium text-white transition-colors hover:bg-violet/20"
        >
          <Plus className="h-4 w-4" /> Nova conversa
        </Link>
      </div>

      <nav className="mt-4 flex-1 overflow-y-auto px-3 pb-4" aria-label="Navegação principal">
        <div className="space-y-0.5">{NAV.map(link)}</div>
        <p className="mb-1.5 mt-5 px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-subtle">Ferramentas</p>
        <div className="space-y-0.5">{MODULES.map(link)}</div>
        <p className="mb-1.5 mt-5 px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-subtle">Biblioteca</p>
        <div className="space-y-0.5">{LIBRARY.map(link)}</div>

        {conversations.length > 0 && (
          <>
            <p className="mb-1.5 mt-5 px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-subtle">Conversas recentes</p>
            <div className="space-y-0.5">
              {conversations.slice(0, 8).map((c) => (
                <Link
                  key={c.id}
                  href={`/chat/${c.id}`}
                  className={cn(
                    "block truncate rounded-lg px-3 py-1.5 text-[13px] transition-colors",
                    pathname === `/chat/${c.id}` ? "bg-white/[0.06] text-fg" : "text-muted hover:bg-white/[0.04] hover:text-fg",
                  )}
                >
                  {c.title}
                </Link>
              ))}
            </div>
          </>
        )}
      </nav>

      <div className="border-t border-line p-3">
        <Link href="/planos" className="mb-2 block rounded-xl border border-line bg-white/[0.02] p-3 transition-colors hover:border-line-strong">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-fg">
              <Crown className="h-3.5 w-3.5 text-violet-soft" /> Plano {plan === "premium" ? "Premium" : "Free"}
            </span>
            {usage.limit !== null && (
              <span className="text-subtle">
                {usage.used}/{usage.limit} hoje
              </span>
            )}
          </div>
          {usage.limit !== null && (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Uso diário">
              <div className="h-full rounded-full bg-gradient-to-r from-violet to-cyan" style={{ width: `${pct}%` }} />
            </div>
          )}
        </Link>
        <div className="flex items-center gap-2.5 rounded-xl px-1.5 py-1">
          <Avatar name={user.name} src={user.avatarUrl} className="h-8 w-8" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-fg">{user.name}</p>
            <p className="truncate text-xs text-subtle">{user.email}</p>
          </div>
        </div>
        <div className="mt-1 grid grid-cols-3 gap-1">
          <Link href="/perfil" className="flex h-9 items-center justify-center rounded-lg text-muted hover:bg-white/5 hover:text-fg" aria-label="Perfil" title="Perfil">
            <User className="h-4 w-4" />
          </Link>
          <Link href="/configuracoes" className="flex h-9 items-center justify-center rounded-lg text-muted hover:bg-white/5 hover:text-fg" aria-label="Configurações" title="Configurações">
            <Settings className="h-4 w-4" />
          </Link>
          <form action={signOut}>
            <button className="flex h-9 w-full items-center justify-center rounded-lg text-muted hover:bg-white/5 hover:text-danger" aria-label="Sair" title="Sair">
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-dvh w-[264px] shrink-0 border-r border-line bg-bg-2/70 lg:block">{sidebar}</aside>

      {/* Drawer mobile */}
      <div className={cn("fixed inset-0 z-50 lg:hidden", open ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!open}>
        <div className={cn("absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
        <aside
          className={cn(
            "absolute inset-y-0 left-0 w-[84%] max-w-[300px] border-r border-line bg-bg-2 pt-[var(--sat)] transition-transform duration-200",
            open ? "translate-x-0" : "-translate-x-full",
          )}
          aria-label="Menu"
          {...(!open ? { inert: true } : {})}
        >
          {sidebar}
        </aside>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar mobile */}
        <header className="glass sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line px-3 pt-[var(--sat)] lg:hidden">
          <button onClick={() => setOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-xl text-fg hover:bg-white/5" aria-label="Abrir menu" aria-expanded={open}>
            <Menu className="h-5 w-5" />
          </button>
          <Logo href="/dashboard" />
          <Link href="/chat" className="flex h-10 w-10 items-center justify-center rounded-xl text-fg hover:bg-white/5" aria-label="Nova conversa">
            <Plus className="h-5 w-5" />
          </Link>
        </header>
        <main id="conteudo" className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
