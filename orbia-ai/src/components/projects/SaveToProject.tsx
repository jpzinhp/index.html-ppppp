"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { BookmarkPlus, Check } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Label, Select } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { listProjectsForPicker, saveGeneration } from "@/app/actions/data";
import type { ModuleId } from "@/lib/supabase/types";
import { cn } from "@/lib/cn";

export function SaveToProjectButton({
  module,
  tool,
  title,
  content,
  prompt,
  className,
  variant = "ghost",
}: {
  module: ModuleId;
  tool: string;
  title: string;
  content: string;
  prompt?: string;
  className?: string;
  variant?: "ghost" | "secondary";
}) {
  const [open, setOpen] = useState(false);
  const [projects, setProjects] = useState<{ id: string; name: string }[] | null>(null);
  const [target, setTarget] = useState<string>("");
  const [newName, setNewName] = useState("");
  const [name, setName] = useState(title);
  const [saved, setSaved] = useState<{ projectId: string | null } | null>(null);
  const [pending, start] = useTransition();
  const toast = useToast();

  function openModal() {
    setOpen(true);
    setSaved(null);
    setName(title.slice(0, 160));
    if (!projects) {
      listProjectsForPicker()
        .then((p) => setProjects(p))
        .catch(() => setProjects([]));
    }
  }

  function save() {
    start(async () => {
      const res = await saveGeneration({
        module,
        tool,
        title: name.trim() || "Resultado",
        content,
        prompt: prompt?.slice(0, 8000),
        projectId: target && target !== "__new" && target !== "__none" ? target : null,
        newProjectName: target === "__new" ? newName.trim() : undefined,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setSaved({ projectId: res.data?.projectId ?? null });
      setProjects(null);
      toast.success("Resultado salvo.");
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className={cn(
          variant === "ghost"
            ? "inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted hover:bg-white/5 hover:text-fg"
            : "inline-flex h-9 items-center gap-2 rounded-xl border border-line-strong bg-surface-3 px-3 text-sm font-medium text-fg hover:bg-[#1d2450]",
          className,
        )}
      >
        <BookmarkPlus className={variant === "ghost" ? "h-3.5 w-3.5" : "h-4 w-4"} /> Salvar
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Salvar resultado" description="Guarde este conteúdo no seu histórico e, se quiser, em um projeto.">
        {saved ? (
          <div className="space-y-4">
            <p className="flex items-center gap-2 text-sm text-emerald-200">
              <Check className="h-4 w-4" /> Salvo com sucesso.
            </p>
            <div className="flex flex-wrap gap-2">
              {saved.projectId && (
                <Link href={`/projetos/${saved.projectId}`} className="text-sm text-violet-soft hover:underline">Abrir projeto</Link>
              )}
              <Link href="/historico" className="text-sm text-violet-soft hover:underline">Ver histórico</Link>
            </div>
            <Button variant="secondary" onClick={() => setOpen(false)}>Fechar</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <Label htmlFor="save-title">Título</Label>
              <Input id="save-title" value={name} maxLength={160} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="save-project">Projeto</Label>
              <Select id="save-project" value={target} onChange={(e) => setTarget(e.target.value)} disabled={!projects}>
                <option value="">{projects ? "Sem projeto (só histórico)" : "Carregando projetos…"}</option>
                {projects?.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
                <option value="__new">+ Criar novo projeto</option>
              </Select>
            </div>
            {target === "__new" && (
              <div>
                <Label htmlFor="save-new">Nome do novo projeto</Label>
                <Input id="save-new" value={newName} maxLength={120} onChange={(e) => setNewName(e.target.value)} placeholder="Ex.: Minha marca de roupas" />
              </div>
            )}
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button onClick={save} loading={pending} disabled={target === "__new" && !newName.trim()}>Salvar</Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
