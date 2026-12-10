import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FolderKanban, MessagesSquare, Star, AlertTriangle } from "lucide-react";
import { CommandBox } from "@/components/layout/CommandBox";
import { Badge, Card, EmptyState } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { getPlanInfo, getProjectsLite, getRecentConversations, requireUser } from "@/lib/data";
import { isAIConfigured } from "@/lib/ai/provider";
import { MODULES, PROJECT_CATEGORIES } from "@/lib/tools";
import { formatRelative } from "@/lib/format";

export const metadata: Metadata = { title: "Início" };

function greeting() {
  const h = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hour12: false, timeZone: "America/Sao_Paulo" }).format(new Date()));
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

export default async function DashboardPage() {
  const user = await requireUser();
  const [plan, conversations, projects] = await Promise.all([getPlanInfo(), getRecentConversations(6), getProjectsLite()]);
  const firstName = user.name.split(" ")[0];
  const aiReady = isAIConfigured();
  const limit = plan.limits?.daily_ai_requests ?? 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <section className="animate-fade-up">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <Badge tone="violet">Plano {plan.plan === "premium" ? "Premium" : "Free"}</Badge>
          {limit > 0 && <Badge>{Math.max(limit - plan.usedToday, 0)} usos de IA restantes hoje</Badge>}
        </div>
        <h1 className="mt-3 text-[1.75rem] font-semibold tracking-tight text-white sm:text-4xl">
          {greeting()}, <span className="text-gradient">{firstName}</span>.
        </h1>
        <p className="mt-2 text-[15px] text-muted sm:text-base">O que você quer criar, planejar ou aprender hoje?</p>
      </section>

      {!aiReady && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <p>
            A IA ainda não foi configurada pelo administrador. Defina <code className="font-mono">AI_PROVIDER</code> e a chave do
            provider no servidor (veja o README). Projetos e histórico já funcionam normalmente.
          </p>
        </div>
      )}

      <section className="mt-6 animate-fade-up [animation-delay:60ms]">
        <CommandBox />
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-sm font-medium uppercase tracking-[0.12em] text-subtle">Ferramentas</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m, i) => (
            <Link
              key={m.id}
              href={m.href}
              className="group relative flex items-start gap-4 overflow-hidden rounded-2xl border border-line bg-surface/70 p-4 transition hover:-translate-y-0.5 hover:border-violet/40 hover:bg-surface-2/80 animate-fade-up"
              style={{ animationDelay: `${80 + i * 30}ms` }}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet/25 bg-violet/10 text-violet-soft">
                <Icon name={m.icon} />
              </div>
              <div className="min-w-0">
                <p className="flex items-center gap-2 font-medium text-white">
                  {m.name}
                  {m.id === "one" && <Badge tone="violet" className="py-0 text-[10px]">Central</Badge>}
                </p>
                <p className="mt-0.5 text-sm text-muted">{m.description}</p>
              </div>
              <ArrowRight className="absolute right-4 top-4 h-4 w-4 text-subtle opacity-0 transition group-hover:opacity-100" />
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-medium uppercase tracking-[0.12em] text-subtle">Conversas recentes</h2>
            <Link href="/historico" className="text-sm text-violet-soft hover:underline">Ver histórico</Link>
          </div>
          <Card className="divide-y divide-line">
            {conversations.length === 0 ? (
              <EmptyState icon={<MessagesSquare className="h-6 w-6" />} title="Nenhuma conversa ainda" description="Comece pelo campo acima ou abra o chat." />
            ) : (
              conversations.map((c) => (
                <Link key={c.id} href={`/chat/${c.id}`} className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-white/[0.03]">
                  <span className="flex min-w-0 items-center gap-3">
                    <MessagesSquare className="h-4 w-4 shrink-0 text-subtle" />
                    <span className="truncate text-sm text-fg">{c.title}</span>
                  </span>
                  <span className="shrink-0 text-xs text-subtle">{formatRelative(c.updated_at)}</span>
                </Link>
              ))
            )}
          </Card>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-medium uppercase tracking-[0.12em] text-subtle">Projetos recentes</h2>
            <Link href="/projetos" className="text-sm text-violet-soft hover:underline">Ver todos</Link>
          </div>
          <Card className="divide-y divide-line">
            {projects.length === 0 ? (
              <EmptyState icon={<FolderKanban className="h-6 w-6" />} title="Nenhum projeto ainda" description="Salve resultados da IA em projetos para organizar suas ideias." />
            ) : (
              projects.slice(0, 6).map((p) => (
                <Link key={p.id} href={`/projetos/${p.id}`} className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-white/[0.03]">
                  <span className="flex min-w-0 items-center gap-3">
                    <FolderKanban className="h-4 w-4 shrink-0 text-subtle" />
                    <span className="truncate text-sm text-fg">{p.name}</span>
                    {p.is_favorite && <Star className="h-3.5 w-3.5 shrink-0 fill-warning text-warning" aria-label="Favorito" />}
                  </span>
                  <span className="shrink-0 text-xs text-subtle">{PROJECT_CATEGORIES.find((c) => c.id === p.category)?.label}</span>
                </Link>
              ))
            )}
          </Card>
        </section>
      </div>
    </div>
  );
}
