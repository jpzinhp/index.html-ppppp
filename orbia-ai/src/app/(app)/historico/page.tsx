import type { Metadata } from "next";
import { History } from "lucide-react";
import Link from "next/link";
import { Card, EmptyState, PageHeader } from "@/components/ui/Card";
import { ConversationItem } from "@/components/chat/ConversationList";
import { GenerationList } from "@/components/projects/GenerationList";
import { createClient } from "@/lib/supabase/server";
import { getProjectsLite } from "@/lib/data";

export const metadata: Metadata = { title: "Histórico" };

export default async function HistoryPage({ searchParams }: PageProps<"/historico">) {
  const sp = await searchParams;
  const tab = sp.aba === "resultados" ? "resultados" : "conversas";
  const supabase = await createClient();
  const [{ data: conversations }, { data: gens }, projects] = await Promise.all([
    supabase.from("conversations").select("id, title, updated_at").order("updated_at", { ascending: false }).limit(200),
    supabase.from("saved_generations").select("id, title, module, tool, content, prompt, created_at, project_id").order("created_at", { ascending: false }).limit(200),
    getProjectsLite(),
  ]);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <PageHeader title="Histórico" description="Suas conversas e todos os resultados salvos." icon={<History className="h-5 w-5" />} />
      <div className="mb-5 inline-flex rounded-xl border border-line-strong bg-bg-2 p-1" role="tablist">
        {[
          { id: "conversas", label: `Conversas (${conversations?.length ?? 0})` },
          { id: "resultados", label: `Resultados salvos (${gens?.length ?? 0})` },
        ].map((t) => (
          <Link
            key={t.id}
            href={`/historico?aba=${t.id}`}
            role="tab"
            aria-selected={tab === t.id}
            className={`rounded-lg px-3 py-1.5 text-sm ${tab === t.id ? "bg-violet/20 text-white" : "text-muted hover:text-fg"}`}
          >
            {t.label}
          </Link>
        ))}
      </div>
      {tab === "conversas" ? (
        conversations && conversations.length > 0 ? (
          <Card className="space-y-0.5 p-2">
            {conversations.map((c) => <ConversationItem key={c.id} c={c} />)}
          </Card>
        ) : (
          <EmptyState title="Nenhuma conversa ainda" description="Suas conversas com o ORBIA Chat aparecerão aqui." />
        )
      ) : (
        <GenerationList items={gens ?? []} projects={projects.map((p) => ({ id: p.id, name: p.name }))} searchable />
      )}
    </div>
  );
}
