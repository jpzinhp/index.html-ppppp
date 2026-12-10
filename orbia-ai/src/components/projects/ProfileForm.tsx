"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input, Label, Select } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { updateProfile } from "@/app/actions/data";
import type { ProfileRow } from "@/lib/supabase/types";

export function ProfileForm({ profile, fallbackName }: { profile: ProfileRow | null; fallbackName: string }) {
  const [fullName, setFullName] = useState(profile?.full_name ?? fallbackName);
  const [level, setLevel] = useState<ProfileRow["education_level"]>(profile?.education_level ?? null);
  const [style, setStyle] = useState<ProfileRow["response_style"]>(profile?.response_style ?? "equilibrado");
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await updateProfile({ full_name: fullName, education_level: level, response_style: style });
          if (!res.ok) return toast.error(res.error);
          toast.success("Perfil atualizado.");
          router.refresh();
        });
      }}
      className="space-y-4"
    >
      <div>
        <Label htmlFor="pf-name">Nome</Label>
        <Input id="pf-name" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={120} autoComplete="name" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="pf-level">Nível de estudo</Label>
          <Select id="pf-level" value={level ?? ""} onChange={(e) => setLevel((e.target.value || null) as ProfileRow["education_level"])}>
            <option value="">Prefiro não informar</option>
            <option value="fundamental">Ensino fundamental</option>
            <option value="medio">Ensino médio</option>
            <option value="superior">Ensino superior</option>
            <option value="pos">Pós-graduação</option>
            <option value="outro">Outro</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="pf-style">Estilo das respostas no chat</Label>
          <Select id="pf-style" value={style} onChange={(e) => setStyle(e.target.value as ProfileRow["response_style"])}>
            <option value="conciso">Conciso</option>
            <option value="equilibrado">Equilibrado</option>
            <option value="detalhado">Detalhado</option>
          </Select>
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" loading={pending}>Salvar perfil</Button>
      </div>
    </form>
  );
}
