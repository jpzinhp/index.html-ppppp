"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useCompletion } from "@ai-sdk/react";
import { AlertCircle, Crown, Loader2, RotateCcw, Sparkles, Square, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge, Card } from "@/components/ui/Card";
import { Label, Select, Textarea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Markdown } from "@/components/ui/Markdown";
import { CopyButton } from "@/components/ui/CopyButton";
import { SaveToProjectButton } from "@/components/projects/SaveToProject";
import { HtmlPreview } from "./HtmlPreview";
import { FlashcardDeck, flashcardsToMarkdown, type Card as FlashCard } from "./Flashcards";
import { friendlyError, readApiError } from "@/lib/errors";
import type { ToolDef, ToolModule } from "@/lib/tools";
import type { PlanId } from "@/lib/supabase/types";
import { cn } from "@/lib/cn";

type Extra = { id: string; name: string; description: string; icon: string; render: () => React.ReactNode };

export function ToolWorkspace({
  module,
  tools,
  plan,
  initialToolId,
  initialPrompt,
  extras = [],
}: {
  module: ToolModule;
  tools: readonly ToolDef[];
  plan: PlanId;
  initialToolId?: string;
  initialPrompt?: string;
  extras?: Extra[];
}) {
  const firstValid = tools.find((t) => t.id === initialToolId) ?? extras.find((e) => e.id === initialToolId);
  const [activeId, setActiveId] = useState<string>(firstValid?.id ?? tools[0].id);
  const tool = tools.find((t) => t.id === activeId);
  const extra = extras.find((e) => e.id === activeId);

  return (
    <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
      {/* Lista de ferramentas: carrossel no mobile, coluna no desktop */}
      <nav aria-label="Ferramentas" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0">
        <ul className="flex gap-2 pb-1 lg:flex-col lg:gap-1">
          {[...tools.map((t) => ({ id: t.id, name: t.name, icon: t.icon, premium: t.premium })), ...extras.map((e) => ({ id: e.id, name: e.name, icon: e.icon, premium: false }))].map((t) => (
            <li key={t.id} className="shrink-0">
              <button
                onClick={() => setActiveId(t.id)}
                aria-current={activeId === t.id ? "true" : undefined}
                className={cn(
                  "flex h-10 w-full items-center gap-2.5 whitespace-nowrap rounded-xl border px-3 text-left text-sm transition",
                  activeId === t.id
                    ? "border-violet/40 bg-violet/15 text-white"
                    : "border-line bg-surface/50 text-muted hover:border-line-strong hover:text-fg lg:border-transparent lg:bg-transparent",
                )}
              >
                <Icon name={t.icon} className={cn("h-4 w-4 shrink-0", activeId === t.id && "text-violet-soft")} />
                <span className="truncate">{t.name}</span>
                {t.premium && <Crown className="ml-auto h-3.5 w-3.5 shrink-0 text-warning" aria-label="Premium" />}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="min-w-0">
        {tool && (
          <ToolRunner
            key={tool.id}
            module={module}
            tool={tool}
            plan={plan}
            initialPrompt={tool.id === initialToolId ? initialPrompt : undefined}
          />
        )}
        {extra && (
          <div key={extra.id}>
            <ToolHeader name={extra.name} description={extra.description} icon={extra.icon} />
            {extra.render()}
          </div>
        )}
      </div>
    </div>
  );
}

function ToolHeader({ name, description, icon, premium }: { name: string; description: string; icon: string; premium?: boolean }) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet/25 bg-violet/10 text-violet-soft">
        <Icon name={icon} />
      </div>
      <div>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
          {name}
          {premium && <Badge tone="warning"><Crown className="h-3 w-3" /> Premium</Badge>}
        </h2>
        <p className="text-sm text-muted">{description}</p>
      </div>
    </div>
  );
}

function ToolRunner({ module, tool, plan, initialPrompt }: { module: ToolModule; tool: ToolDef; plan: PlanId; initialPrompt?: string }) {
  const [prompt, setPrompt] = useState(initialPrompt ?? "");
  const defaults = useMemo(() => Object.fromEntries((tool.options ?? []).map((o) => [o.key, o.default])), [tool]);
  const [options, setOptions] = useState<Record<string, string>>(defaults);
  const [lastPrompt, setLastPrompt] = useState("");
  const outputRef = useRef<HTMLDivElement>(null);

  // Texto (markdown/html): streaming
  const { completion, complete, isLoading, error, stop, setCompletion } = useCompletion({
    api: "/api/generate",
  });

  // Flashcards (estruturado) e imagens: requisições JSON
  const [busy, setBusy] = useState(false);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [deck, setDeck] = useState<{ title: string; cards: FlashCard[] } | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [imageStatus, setImageStatus] = useState<{ available: boolean; message: string | null } | null>(null);

  useEffect(() => {
    if (tool.output !== "image") return;
    fetch("/api/image")
      .then((r) => r.json())
      .then(setImageStatus)
      .catch(() => setImageStatus({ available: false, message: "Não foi possível verificar o recurso de imagens." }));
  }, [tool.output]);

  const premiumLocked = tool.premium && plan !== "premium";
  const imageUnavailable = tool.output === "image" && imageStatus && !imageStatus.available;
  const loading = isLoading || busy;

  async function run(text = prompt) {
    const clean = text.trim();
    if (clean.length < 2 || loading) return;
    setLastPrompt(clean);
    setJsonError(null);
    requestAnimationFrame(() => outputRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));

    if (tool.output === "flashcards" || tool.output === "image") {
      setBusy(true);
      setDeck(null);
      setImage(null);
      try {
        const res = await fetch(tool.output === "flashcards" ? "/api/flashcards" : "/api/image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: clean, options }),
        });
        if (!res.ok) throw new Error(await readApiError(res));
        const data = await res.json();
        if (tool.output === "flashcards") setDeck(data);
        else setImage(data.dataUrl);
      } catch (e) {
        setJsonError(friendlyError(e));
      } finally {
        setBusy(false);
      }
      return;
    }
    setCompletion("");
    await complete(clean, { body: { module, toolId: tool.id, options } });
  }

  const resultText =
    tool.output === "flashcards" && deck ? flashcardsToMarkdown(deck.title, deck.cards) : tool.output === "image" ? "" : completion;
  const errorText = jsonError ?? (error ? friendlyError(error) : null);
  const hasResult = Boolean(resultText || image);

  return (
    <div>
      <ToolHeader name={tool.name} description={tool.description} icon={tool.icon} premium={tool.premium} />

      {premiumLocked || imageUnavailable ? (
        <Card className="p-5">
          <div className="flex items-start gap-3">
            <Crown className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
            <div className="text-sm">
              {imageUnavailable ? (
                <>
                  <p className="font-medium text-fg">Recurso ainda não disponível</p>
                  <p className="mt-1 text-muted">{imageStatus?.message} Enquanto isso, use o <strong className="text-fg">Gerador de prompts</strong> para criar descrições prontas para outras ferramentas de imagem.</p>
                </>
              ) : (
                <>
                  <p className="font-medium text-fg">Disponível no plano Premium (em breve)</p>
                  <p className="mt-1 text-muted">Esta ferramenta fará parte do plano Premium. Por enquanto, use o Gerador de prompts para criar descrições de imagens.</p>
                </>
              )}
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-4 sm:p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run();
            }}
            className="space-y-4"
          >
            <div>
              <Label htmlFor={`prompt-${tool.id}`}>{tool.inputLabel}</Label>
              <Textarea
                id={`prompt-${tool.id}`}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    run();
                  }
                }}
                placeholder={tool.placeholder}
                maxLength={8000}
                rows={4}
                className={tool.id.includes("codigo") ? "font-mono text-sm" : undefined}
              />
            </div>
            {tool.options && tool.options.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {tool.options.map((o) => (
                  <div key={o.key}>
                    <Label htmlFor={`${tool.id}-${o.key}`}>{o.label}</Label>
                    <Select id={`${tool.id}-${o.key}`} value={options[o.key]} onChange={(e) => setOptions((s) => ({ ...s, [o.key]: e.target.value }))}>
                      {o.choices.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </Select>
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="hidden text-xs text-subtle sm:inline">Ctrl/⌘ + Enter para gerar</span>
              {isLoading ? (
                <Button variant="secondary" onClick={() => stop()}>
                  <Square className="h-4 w-4 fill-current" /> Parar
                </Button>
              ) : (
                <Button type="submit" loading={busy} disabled={prompt.trim().length < 2} className="w-full sm:w-auto">
                  {!busy && <Wand2 className="h-4 w-4" />} Gerar
                </Button>
              )}
            </div>
          </form>
        </Card>
      )}

      <div ref={outputRef} className="scroll-mt-20">
        {errorText && (
          <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-red-100">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" /> {errorText}
          </div>
        )}

        {(loading || hasResult) && (
          <Card className="mt-4 p-4 sm:p-6 animate-fade-in">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-fg">
                {loading ? <Loader2 className="h-4 w-4 animate-spin text-violet-soft" /> : <Sparkles className="h-4 w-4 text-violet-soft" />}
                {loading ? "Gerando…" : "Resultado"}
              </span>
              {!loading && hasResult && (
                <div className="flex flex-wrap items-center gap-1">
                  {resultText && <CopyButton text={resultText} />}
                  <button onClick={() => run(lastPrompt)} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted hover:bg-white/5 hover:text-fg">
                    <RotateCcw className="h-3.5 w-3.5" /> Gerar novamente
                  </button>
                  {resultText && (
                    <SaveToProjectButton module={module} tool={tool.id} title={`${tool.name}: ${lastPrompt.slice(0, 100)}`} content={resultText} prompt={lastPrompt} variant="secondary" />
                  )}
                </div>
              )}
            </div>

            {tool.output === "html" ? (
              <HtmlPreview text={completion} streaming={isLoading} />
            ) : tool.output === "flashcards" ? (
              deck ? <FlashcardDeck title={deck.title} cards={deck.cards} /> : <SkeletonLines />
            ) : tool.output === "image" ? (
              image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt={lastPrompt} className="mx-auto max-h-[560px] rounded-xl" />
              ) : (
                <SkeletonLines />
              )
            ) : completion ? (
              <Markdown>{completion}</Markdown>
            ) : (
              <SkeletonLines />
            )}
          </Card>
        )}
      </div>
    </div>
  );
}

function SkeletonLines() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {[90, 75, 82, 60].map((w, i) => (
        <div key={i} className="h-3.5 rounded-full bg-white/[0.06] animate-pulse-soft" style={{ width: `${w}%`, animationDelay: `${i * 0.15}s` }} />
      ))}
    </div>
  );
}
