"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Label, Select, Textarea } from "@/components/ui/Field";
import { Markdown } from "@/components/ui/Markdown";
import { useToast } from "@/components/ui/Toast";
import { deleteProject, toggleFavorite, updateProject } from "@/app/actions/data";
import { PROJECT_CATEGORIES } from "@/lib/tools";
import type { ProjectCategory, ProjectRow, ProjectStatus } from "@/lib/supabase/types";
import { cn } from "@/lib/cn";

export function ProjectEditor({ project }: { project: ProjectRow }) {
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? "");
  const [category, setCategory] = useState<ProjectCategory>(project.category);
  const [status, setStatus] = useState<ProjectStatus>(project.status);
  const [notes, setNotes] = useState(project.notes ?? "");
  const [fav, setFav] = useState(project.is_favorite);
  const [preview, setPreview] = useState(Boolean(project.notes));
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();

  const dirty =
    name !== project.name || description !== (project.description ?? "") || category !== project.category || status !== project.status || notes !== (project.notes ?? "");

  function save() {
    start(async () => {
      const res = await updateProject(project.id, { name, description, category, status, notes });
      if (!res.ok) return toast.error(res.error);
      toast.success("Projeto salvo.");
      router.refresh();
    });
  }

  function remove() {
    if (!confirm(`Excluir o projeto "${project.name}"? Os resultados salvos nele continuarão no histórico, sem projeto.`)) return;
    start(async () => {
      const res = await deleteProject(project.id);
      if (!res.ok) return toast.error(res.error);
      toast.success("Projeto excluído.");
      router.push("/projetos");
    });
  }

  function toggleFav() {
    setFav(!fav);
    start(async () => {
      const res = await toggleFavorite(project.id, !fav);
      if (!res.ok) {
        setFav(fav);
        toast.error(res.error);
      }
    });
  }

  return (
    <Card className="p-4 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="pe-name">Nome do projeto</Label>
          <div className="flex gap-2">
            <Input id="pe-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
            <button onClick={toggleFav} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line-strong text-subtle hover:text-warning" aria-label={fav ? "Remover dos favoritos" : "Favoritar"} aria-pressed={fav}>
              <Star className={cn("h-4 w-4", fav && "fill-warning text-warning")} />
            </button>
          </div>
        </div>
        <div>
          <Label htmlFor="pe-cat">Categoria</Label>
          <Select id="pe-cat" value={category} onChange={(e) => setCategory(e.target.value as ProjectCategory)}>
            {PROJECT_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </Select>
        </div>
        <div>
          <Label htmlFor="pe-status">Status</Label>
          <Select id="pe-status" value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)}>
            <option value="ativo">Ativo</option>
            <option value="pausado">Pausado</option>
            <option value="concluido">Concluído</option>
          </Select>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="pe-desc">Descrição</Label>
          <Textarea id="pe-desc" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={2000} rows={2} className="min-h-20" />
        </div>
        <div className="sm:col-span-2">
          <div className="mb-1.5 flex items-center justify-between">
            <Label htmlFor="pe-notes" className="mb-0">Anotações e plano (Markdown)</Label>
            <button onClick={() => setPreview((p) => !p)} className="text-xs text-violet-soft hover:underline">{preview ? "Editar" : "Visualizar"}</button>
          </div>
          {preview && notes ? (
            <div className="rounded-xl border border-line-strong bg-bg-2/60 p-4"><Markdown>{notes}</Markdown></div>
          ) : (
            <Textarea id="pe-notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={50000} rows={8} placeholder="Anote ideias, decisões e próximos passos…" className="font-mono text-sm" />
          )}
        </div>
      </div>
      <div className="mt-5 flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-between">
        <Button variant="danger" onClick={remove} disabled={pending}><Trash2 className="h-4 w-4" /> Excluir projeto</Button>
        <Button onClick={save} loading={pending} disabled={!dirty || !name.trim()}>{!pending && <Save className="h-4 w-4" />} Salvar alterações</Button>
      </div>
    </Card>
  );
}
