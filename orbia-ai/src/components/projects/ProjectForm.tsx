"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Label, Select, Textarea, FormMessage } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { createProject } from "@/app/actions/data";
import { PROJECT_CATEGORIES } from "@/lib/tools";
import type { ProjectCategory } from "@/lib/supabase/types";

export function NewProjectButton({ disabled, limitText }: { disabled?: boolean; limitText?: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ProjectCategory>("geral");
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();

  function submit() {
    setError(undefined);
    start(async () => {
      const res = await createProject({ name, description, category });
      if (!res.ok) return setError(res.error);
      toast.success("Projeto criado.");
      setOpen(false);
      router.push(`/projetos/${res.data!.id}`);
    });
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} disabled={disabled} title={disabled ? limitText : undefined}>
        <Plus className="h-4 w-4" /> Novo projeto
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Novo projeto" description={limitText}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="space-y-4"
        >
          <div>
            <Label htmlFor="p-name">Nome</Label>
            <Input id="p-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required autoFocus placeholder="Ex.: Loja de roupas Aurora" />
          </div>
          <div>
            <Label htmlFor="p-cat">Categoria</Label>
            <Select id="p-cat" value={category} onChange={(e) => setCategory(e.target.value as ProjectCategory)}>
              {PROJECT_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="p-desc">Descrição (opcional)</Label>
            <Textarea id="p-desc" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={2000} rows={3} />
          </div>
          <FormMessage error={error} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={pending} disabled={!name.trim()}>Criar projeto</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
