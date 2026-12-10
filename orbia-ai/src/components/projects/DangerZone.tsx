"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { FormMessage, Input, Label } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { deleteAccount, deleteAllMyData } from "@/app/actions/data";

export function DangerZone({ canDeleteAccount }: { canDeleteAccount: boolean }) {
  const [mode, setMode] = useState<"data" | "account" | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();

  function confirm() {
    setError(undefined);
    start(async () => {
      const res = mode === "data" ? await deleteAllMyData(text) : await deleteAccount(text);
      if (!res.ok) return setError(res.error);
      toast.success(res.message ?? "Concluído.");
      setMode(null);
      setText("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 rounded-xl border border-line p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium text-fg">Excluir todos os meus dados</p>
          <p className="text-sm text-muted">Remove conversas, projetos e resultados salvos. Sua conta continua ativa.</p>
        </div>
        <Button variant="danger" onClick={() => setMode("data")}>Excluir dados</Button>
      </div>
      <div className="flex flex-col gap-3 rounded-xl border border-danger/30 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium text-fg">Excluir minha conta</p>
          <p className="text-sm text-muted">
            {canDeleteAccount ? "Apaga sua conta e todos os dados de forma permanente." : "Exclusão automática não habilitada nesta instalação; fale com o suporte."}
          </p>
        </div>
        <Button variant="danger" onClick={() => setMode("account")} disabled={!canDeleteAccount}>Excluir conta</Button>
      </div>
      <Modal
        open={mode !== null}
        onClose={() => { setMode(null); setText(""); setError(undefined); }}
        title={mode === "account" ? "Excluir conta permanentemente" : "Excluir todos os dados"}
        description="Esta ação não pode ser desfeita."
      >
        <div className="space-y-4">
          <div>
            <Label htmlFor="dz-confirm">Digite EXCLUIR para confirmar</Label>
            <Input id="dz-confirm" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
          </div>
          <FormMessage error={error} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setMode(null)}>Cancelar</Button>
            <Button variant="danger" onClick={confirm} loading={pending} disabled={text !== "EXCLUIR"}>Confirmar exclusão</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
