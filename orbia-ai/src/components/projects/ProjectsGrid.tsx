"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FolderKanban, Search, Star } from "lucide-react";
import { Badge, EmptyState } from "@/components/ui/Card";
import { Input } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { toggleFavorite } from "@/app/actions/data";
import { PROJECT_CATEGORIES } from "@/lib/tools";
import { formatRelative } from "@/lib/format";
import type { ProjectRow } from "@/lib/supabase/types";
import { cn } from "@/lib/cn";

type P = Pick<ProjectRow, "id" | "name" | "description" | "category" | "status" | "is_favorite" | "updated_at"> & { generations: number };

const STATUS: Record<string, string> = { ativo: "Ativo", pausado: "Pausado", concluido: "Concluído" };

export function ProjectsGrid({ projects }: { projects: P[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("todos");
  const [items, setItems] = useState(projects);
  const [, start] = useTransition();
  const router = useRouter();
  const toast = useToast();

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return items
      .filter((p) => (cat === "todos" ? true : cat === "favoritos" ? p.is_favorite : p.category === cat))
      .filter((p) => !t || p.name.toLowerCase().includes(t) || (p.description ?? "").toLowerCase().includes(t))
      .sort((a, b) => Number(b.is_favorite) - Number(a.is_favorite));
  }, [items, q, cat]);

  function fav(p: P) {
    setItems((xs) => xs.map((x) => (x.id === p.id ? { ...x, is_favorite: !x.is_favorite } : x)));
    start(async () => {
      const res = await toggleFavorite(p.id, !p.is_favorite);
      if (!res.ok) {
        toast.error(res.error);
        setItems((xs) => xs.map((x) => (x.id === p.id ? { ...x, is_favorite: p.is_favorite } : x)));
      } else router.refresh();
    });
  }

  if (projects.length === 0) {
    return <EmptyState icon={<FolderKanban className="h-8 w-8" />} title="Você ainda não tem projetos" description="Crie um projeto ou use a ORBIA ONE para transformar um objetivo em um projeto organizado." />;
  }

  const filters = [{ id: "todos", label: "Todos" }, { id: "favoritos", label: "Favoritos" }, ...PROJECT_CATEGORIES];

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar projetos" className="pl-9" aria-label="Buscar projetos" />
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {filters.map((f) => (
            <button key={f.id} onClick={() => setCat(f.id)} className={cn("shrink-0 rounded-full border px-3 py-1.5 text-sm transition", cat === f.id ? "border-violet/50 bg-violet/15 text-white" : "border-line text-muted hover:text-fg")}>
              {f.label}
            </button>
          ))}
        </div>
      </div>
      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">Nenhum projeto encontrado com esses filtros.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <div key={p.id} className="group relative flex flex-col rounded-2xl border border-line bg-surface/70 p-4 transition hover:border-violet/40">
              <div className="flex items-start justify-between gap-2">
                <Link href={`/projetos/${p.id}`} className="min-w-0 font-medium text-white after:absolute after:inset-0 after:content-['']">
                  <span className="line-clamp-2">{p.name}</span>
                </Link>
                <button onClick={() => fav(p)} className="relative z-10 -m-1 rounded-lg p-1.5 text-subtle hover:text-warning" aria-label={p.is_favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"} aria-pressed={p.is_favorite}>
                  <Star className={cn("h-4 w-4", p.is_favorite && "fill-warning text-warning")} />
                </button>
              </div>
              {p.description && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{p.description}</p>}
              <div className="mt-auto flex flex-wrap items-center gap-2 pt-4 text-xs text-subtle">
                <Badge>{PROJECT_CATEGORIES.find((c) => c.id === p.category)?.label}</Badge>
                <Badge tone={p.status === "concluido" ? "success" : p.status === "pausado" ? "warning" : "violet"}>{STATUS[p.status]}</Badge>
                <span className="ml-auto">{p.generations} itens · {formatRelative(p.updated_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
