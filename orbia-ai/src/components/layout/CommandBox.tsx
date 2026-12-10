"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowUp, MessagesSquare, Orbit } from "lucide-react";
import { quickIntent } from "@/lib/intent";
import { MODULES } from "@/lib/tools";
import { Icon } from "@/components/ui/Icon";

const EXAMPLES = [
  "Quero criar uma marca de roupas",
  "Quero criar um aplicativo de agendamentos",
  "Preciso estudar para o ENEM em 6 meses",
  "Quero começar um canal no YouTube sobre culinária",
];

export function CommandBox() {
  const [value, setValue] = useState("");
  const router = useRouter();
  const suggestions = useMemo(() => quickIntent(value), [value]);

  function go(target: "one" | "chat") {
    const q = value.trim();
    if (!q) return;
    router.push(target === "one" ? `/one?q=${encodeURIComponent(q)}` : `/chat?q=${encodeURIComponent(q)}`);
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go("one");
        }}
        className="ring-glow rounded-2xl border border-violet/30 bg-surface/90 p-2 transition focus-within:border-violet/60"
      >
        <label htmlFor="command" className="sr-only">O que você quer criar hoje?</label>
        <textarea
          id="command"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              go("one");
            }
          }}
          rows={2}
          maxLength={4000}
          placeholder="Descreva seu objetivo… ex.: “Quero criar uma marca de roupas.”"
          className="block w-full resize-none bg-transparent px-3 py-2.5 text-[16px] leading-relaxed text-fg placeholder:text-subtle focus:outline-none"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-1">
          <button
            type="button"
            onClick={() => go("chat")}
            disabled={!value.trim()}
            className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm text-muted transition hover:bg-white/5 hover:text-fg disabled:opacity-40"
          >
            <MessagesSquare className="h-4 w-4" /> Perguntar no chat
          </button>
          <button
            type="submit"
            disabled={!value.trim()}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-b from-violet to-violet-strong px-4 text-sm font-medium text-white shadow-lg transition hover:brightness-110 disabled:opacity-40"
          >
            <Orbit className="h-4 w-4" /> Planejar com ORBIA ONE <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </form>

      {suggestions.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 animate-fade-in">
          <span className="text-xs text-subtle">Ferramentas relacionadas:</span>
          {suggestions.map((id) => {
            const m = MODULES.find((x) => x.id === id)!;
            return (
              <Link key={id} href={m.href} className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white/[0.03] px-3 py-1 text-xs text-fg hover:border-violet/50">
                <Icon name={m.icon} className="h-3.5 w-3.5 text-violet-soft" /> {m.name}
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button key={ex} type="button" onClick={() => setValue(ex)} className="rounded-full border border-line bg-white/[0.02] px-3 py-1.5 text-xs text-muted transition hover:border-line-strong hover:text-fg">
              {ex}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
