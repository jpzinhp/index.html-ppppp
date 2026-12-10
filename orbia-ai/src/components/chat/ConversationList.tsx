"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Check, MessagesSquare, Pencil, Plus, Trash2, X } from "lucide-react";
import { deleteConversation, renameConversation } from "@/app/actions/data";
import { useToast } from "@/components/ui/Toast";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/cn";

type Conv = { id: string; title: string; updated_at: string };

export function ConversationItem({ c, active, showDate = true }: { c: Conv; active?: boolean; showDate?: boolean }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(c.title);
  const [pending, start] = useTransition();
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();

  function save() {
    start(async () => {
      const res = await renameConversation(c.id, title);
      if (!res.ok) toast.error(res.error);
      else {
        setEditing(false);
        router.refresh();
      }
    });
  }

  function remove() {
    if (!confirm(`Excluir a conversa "${c.title}"? Esta ação não pode ser desfeita.`)) return;
    start(async () => {
      const res = await deleteConversation(c.id);
      if (!res.ok) return toast.error(res.error);
      toast.success("Conversa excluída.");
      if (pathname === `/chat/${c.id}`) router.push("/chat");
      else router.refresh();
    });
  }

  if (editing) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="flex items-center gap-1 rounded-lg bg-white/[0.04] p-1"
      >
        <input
          autoFocus
          value={title}
          maxLength={120}
          onChange={(e) => setTitle(e.target.value)}
          className="h-8 min-w-0 flex-1 rounded-md bg-bg-2 px-2 text-sm text-fg focus:outline-none focus:ring-1 focus:ring-violet/50"
          aria-label="Novo título"
        />
        <button type="submit" disabled={pending} className="rounded-md p-1.5 text-success hover:bg-white/5" aria-label="Salvar título"><Check className="h-4 w-4" /></button>
        <button type="button" onClick={() => { setEditing(false); setTitle(c.title); }} className="rounded-md p-1.5 text-muted hover:bg-white/5" aria-label="Cancelar"><X className="h-4 w-4" /></button>
      </form>
    );
  }

  return (
    <div className={cn("group flex items-center gap-1 rounded-lg pr-1 transition-colors", active ? "bg-white/[0.06]" : "hover:bg-white/[0.04]", pending && "opacity-50")}>
      <Link href={`/chat/${c.id}`} className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2">
        <MessagesSquare className="h-4 w-4 shrink-0 text-subtle" />
        <span className="min-w-0 flex-1">
          <span className={cn("block truncate text-sm", active ? "text-white" : "text-fg/90")}>{c.title}</span>
          {showDate && <span className="block text-[11px] text-subtle">{formatRelative(c.updated_at)}</span>}
        </span>
      </Link>
      <div className="flex shrink-0 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
        <button onClick={() => setEditing(true)} className="rounded-md p-1.5 text-subtle hover:bg-white/5 hover:text-fg" aria-label={`Renomear ${c.title}`}><Pencil className="h-3.5 w-3.5" /></button>
        <button onClick={remove} className="rounded-md p-1.5 text-subtle hover:bg-white/5 hover:text-danger" aria-label={`Excluir ${c.title}`}><Trash2 className="h-3.5 w-3.5" /></button>
      </div>
    </div>
  );
}

export function ConversationList({ conversations }: { conversations: Conv[] }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-4">
        <h2 className="text-sm font-medium text-fg">Conversas</h2>
        <Link href="/chat" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong px-2.5 text-xs text-fg hover:border-violet/50" aria-label="Nova conversa">
          <Plus className="h-3.5 w-3.5" /> Nova
        </Link>
      </div>
      <div className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-4">
        {conversations.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-subtle">Suas conversas aparecerão aqui.</p>
        ) : (
          conversations.map((c) => <ConversationItem key={c.id} c={c} active={pathname === `/chat/${c.id}`} />)
        )}
      </div>
    </div>
  );
}
