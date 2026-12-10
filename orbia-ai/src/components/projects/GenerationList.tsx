"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, FileText, Search, Trash2 } from "lucide-react";
import { Badge, EmptyState } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Field";
import { Markdown } from "@/components/ui/Markdown";
import { CopyButton } from "@/components/ui/CopyButton";
import { HtmlPreview, extractHtml } from "@/components/tools/HtmlPreview";
import { useToast } from "@/components/ui/Toast";
import { deleteGeneration, moveGeneration } from "@/app/actions/data";
import { MODULE_LABEL } from "@/lib/tools";
import { formatDate } from "@/lib/format";
import type { SavedGenerationRow } from "@/lib/supabase/types";
import { cn } from "@/lib/cn";

type G = Pick<SavedGenerationRow, "id" | "title" | "module" | "tool" | "content" | "prompt" | "created_at" | "project_id">;

export function GenerationList({
  items,
  projects,
  searchable = false,
  emptyText = "Nenhum resultado salvo ainda.",
}: {
  items: G[];
  projects: { id: string; name: string }[];
  searchable?: boolean;
  emptyText?: string;
}) {
  const [q, setQ] = useState("");
  const [mod, setMod] = useState("todos");
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return items.filter((g) => (mod === "todos" || g.module === mod) && (!t || g.title.toLowerCase().includes(t) || g.content.toLowerCase().includes(t)));
  }, [items, q, mod]);

  if (items.length === 0) return <EmptyState icon={<FileText className="h-7 w-7" />} title={emptyText} description="Use o botão Salvar nos resultados das ferramentas e do chat." />;

  return (
    <div>
      {searchable && (
        <div className="mb-4 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nos resultados" className="pl-9" aria-label="Buscar nos resultados" />
          </div>
          <Select value={mod} onChange={(e) => setMod(e.target.value)} className="sm:w-48" aria-label="Filtrar por módulo">
            <option value="todos">Todos os módulos</option>
            {Object.entries(MODULE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </div>
      )}
      <ul className="space-y-2">
        {filtered.map((g) => <GenerationItem key={g.id} g={g} projects={projects} />)}
      </ul>
      {filtered.length === 0 && <p className="py-8 text-center text-sm text-muted">Nada encontrado.</p>}
    </div>
  );
}

function GenerationItem({ g, projects }: { g: G; projects: { id: string; name: string }[] }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const isHtml = Boolean(extractHtml(g.content).html);

  function remove() {
    if (!confirm(`Excluir "${g.title}"?`)) return;
    start(async () => {
      const res = await deleteGeneration(g.id);
      if (!res.ok) return toast.error(res.error);
      toast.success("Item excluído.");
      router.refresh();
    });
  }

  function move(projectId: string) {
    start(async () => {
      const res = await moveGeneration(g.id, projectId || null);
      if (!res.ok) return toast.error(res.error);
      toast.success(projectId ? "Item movido para o projeto." : "Item removido do projeto.");
      router.refresh();
    });
  }

  return (
    <li className={cn("rounded-2xl border border-line bg-surface/70 transition", pending && "opacity-60")}>
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-3 p-4 text-left" aria-expanded={open}>
        <FileText className="h-4 w-4 shrink-0 text-subtle" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-fg">{g.title}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-subtle">
            <Badge className="py-0">{MODULE_LABEL[g.module] ?? g.module}</Badge>
            {formatDate(g.created_at)}
          </span>
        </span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-subtle transition", open && "rotate-180")} />
      </button>
      {open && (
        <div className="border-t border-line p-4 sm:p-5">
          {g.prompt && <p className="mb-4 rounded-xl bg-white/[0.03] px-3 py-2 text-sm text-muted"><span className="text-subtle">Pedido: </span>{g.prompt}</p>}
          {isHtml ? <HtmlPreview text={g.content} streaming={false} /> : <Markdown>{g.content}</Markdown>}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
            <CopyButton text={g.content} />
            <Select value={g.project_id ?? ""} onChange={(e) => move(e.target.value)} className="h-9 w-auto text-sm" aria-label="Mover para projeto" disabled={pending}>
              <option value="">Sem projeto</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
            <button onClick={remove} className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted hover:bg-danger/10 hover:text-danger">
              <Trash2 className="h-3.5 w-3.5" /> Excluir
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
