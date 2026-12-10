"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCw, Shuffle } from "lucide-react";
import { cn } from "@/lib/cn";

export type Card = { front: string; back: string };

export function flashcardsToMarkdown(title: string, cards: Card[]) {
  return `# ${title}\n\n${cards.map((c, i) => `**${i + 1}. ${c.front}**\n\n${c.back}`).join("\n\n---\n\n")}`;
}

export function FlashcardDeck({ title, cards: initial }: { title: string; cards: Card[] }) {
  const [cards, setCards] = useState(initial);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<number>>(new Set());
  const card = cards[i];

  function go(delta: number) {
    setFlipped(false);
    setI((x) => (x + delta + cards.length) % cards.length);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-white">{title}</h3>
        <span className="text-sm text-muted">
          {i + 1} / {cards.length} · {known.size} dominados
        </span>
      </div>
      <button
        onClick={() => setFlipped((f) => !f)}
        className="group relative block h-64 w-full [perspective:1200px]"
        aria-label={flipped ? "Mostrar pergunta" : "Mostrar resposta"}
      >
        <div className={cn("relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d]", flipped && "[transform:rotateY(180deg)]")}>
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-violet/30 bg-gradient-to-br from-surface-2 to-navy p-6 text-center [backface-visibility:hidden]">
            <span className="mb-3 text-[11px] uppercase tracking-[0.14em] text-violet-soft">Pergunta</span>
            <p className="text-lg font-medium text-white">{card.front}</p>
            <span className="absolute bottom-4 text-xs text-subtle">Toque para virar</span>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-cyan/30 bg-gradient-to-br from-[#0b1a2e] to-surface-2 p-6 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <span className="mb-3 text-[11px] uppercase tracking-[0.14em] text-cyan">Resposta</span>
            <p className="text-[15px] leading-relaxed text-fg">{card.back}</p>
          </div>
        </div>
      </button>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1">
          <button onClick={() => go(-1)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-line-strong text-fg hover:bg-white/5" aria-label="Anterior"><ChevronLeft className="h-5 w-5" /></button>
          <button onClick={() => go(1)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-line-strong text-fg hover:bg-white/5" aria-label="Próximo"><ChevronRight className="h-5 w-5" /></button>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => {
              setKnown((k) => new Set(k).add(i));
              go(1);
            }}
            className="h-10 rounded-xl bg-success/15 px-3 text-sm font-medium text-emerald-200 ring-1 ring-success/30 hover:bg-success/25"
          >
            Já sei
          </button>
          <button
            onClick={() => {
              setCards((c) => [...c].sort(() => Math.random() - 0.5));
              setI(0);
              setFlipped(false);
              setKnown(new Set());
            }}
            className="flex h-10 items-center gap-1.5 rounded-xl border border-line-strong px-3 text-sm text-muted hover:text-fg"
          >
            <Shuffle className="h-4 w-4" /> Embaralhar
          </button>
          <button onClick={() => { setI(0); setFlipped(false); setKnown(new Set()); }} className="flex h-10 w-10 items-center justify-center rounded-xl border border-line-strong text-muted hover:text-fg" aria-label="Recomeçar"><RotateCw className="h-4 w-4" /></button>
        </div>
      </div>
    </div>
  );
}
