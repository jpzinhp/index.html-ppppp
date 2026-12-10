"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCompletion } from "@ai-sdk/react";
import {
  AlertCircle, ArrowRight, CheckCircle2, ChevronDown, CircleDashed, ExternalLink, FolderPlus, HelpCircle, Loader2, Orbit,
  RotateCcw, Square, Wand2,
} from "lucide-react";
import type { OnePlan } from "@/app/api/one/route";
import { Button } from "@/components/ui/Button";
import { Badge, Card } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Markdown } from "@/components/ui/Markdown";
import { CopyButton } from "@/components/ui/CopyButton";
import { useToast } from "@/components/ui/Toast";
import { HtmlPreview } from "./HtmlPreview";
import { saveOnePlan } from "@/app/actions/data";
import { friendlyError, readApiError } from "@/lib/errors";
import { TOOLS, MODULE_LABEL, PROJECT_CATEGORIES, type ToolModule } from "@/lib/tools";

type Deliverable = OnePlan["deliverables"][number];

function planToMarkdown(goal: string, plan: OnePlan) {
  return [
    `# ${plan.projectName}`,
    `**Objetivo:** ${goal}`,
    `## Entendimento\n${plan.understanding}`,
    `## Plano de ação recomendado\n${plan.steps.map((s, i) => `${i + 1}. **${s.title}** — ${s.description}`).join("\n")}`,
    `## Entregas sugeridas\n${plan.deliverables.map((d) => `- [ ] ${d.title} (${d.toolId})`).join("\n")}`,
    plan.questions.length ? `## Perguntas para refinar\n${plan.questions.map((q) => `- ${q}`).join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function OneView({ initialGoal }: { initialGoal: string }) {
  const [goal, setGoal] = useState(initialGoal);
  const [submittedGoal, setSubmittedGoal] = useState("");
  const [plan, setPlan] = useState<OnePlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Record<number, string>>({});
  const [saving, startSaving] = useTransition();
  const started = useRef(false);
  const router = useRouter();
  const toast = useToast();

  async function analyze(text = goal) {
    const clean = text.trim();
    if (clean.length < 3 || loading) return;
    setLoading(true);
    setError(null);
    setPlan(null);
    setResults({});
    setSubmittedGoal(clean);
    try {
      const res = await fetch("/api/one", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal: clean }),
      });
      if (!res.ok) throw new Error(await readApiError(res));
      setPlan(await res.json());
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialGoal && !started.current) {
      started.current = true;
      analyze(initialGoal);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function saveAll() {
    if (!plan) return;
    startSaving(async () => {
      const generations = plan.deliverables
        .map((d, i) => ({ d, content: results[i] }))
        .filter((x) => x.content)
        .map(({ d, content }) => {
          const [module, tool] = d.toolId.split("/") as [ToolModule, string];
          return { module, tool, title: d.title.slice(0, 160), prompt: d.prompt.slice(0, 8000), content };
        });
      const res = await saveOnePlan({
        projectName: plan.projectName.slice(0, 120) || "Novo projeto",
        category: plan.category,
        goal: submittedGoal,
        planMarkdown: planToMarkdown(submittedGoal, plan),
        generations,
      });
      if (!res.ok) return toast.error(res.error);
      toast.success("Projeto criado com o plano e as entregas geradas.");
      router.push(`/projetos/${res.data!.projectId}`);
    });
  }

  const generatedCount = Object.values(results).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <Card className="ring-glow border-violet/30 p-3 sm:p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            analyze();
          }}
        >
          <label htmlFor="one-goal" className="sr-only">Qual é o seu objetivo?</label>
          <Textarea
            id="one-goal"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                analyze();
              }
            }}
            rows={3}
            maxLength={4000}
            placeholder="Ex.: Quero abrir uma loja de roupas femininas online, com pouco investimento, começando pelo Instagram."
            className="min-h-24 border-0 bg-transparent focus:ring-0"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <p className="text-xs text-subtle">A ORBIA ONE planeja e recomenda. Você decide o que gerar.</p>
            <Button type="submit" loading={loading} disabled={goal.trim().length < 3}>
              {!loading && <Orbit className="h-4 w-4" />} {plan ? "Analisar novamente" : "Analisar objetivo"}
            </Button>
          </div>
        </form>
      </Card>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-red-100">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" /> {error}
        </div>
      )}

      {loading && (
        <Card className="flex items-center gap-4 p-6 animate-fade-in">
          <div className="relative h-12 w-12 shrink-0">
            <div className="absolute inset-0 rounded-full border border-violet/30" />
            <div className="absolute inset-0 animate-orbit">
              <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-violet-soft shadow-[0_0_12px_rgb(167_139_250)]" />
            </div>
            <div className="absolute inset-3 rounded-full bg-gradient-to-br from-violet to-cyan opacity-80" />
          </div>
          <div>
            <p className="font-medium text-white">Analisando seu objetivo…</p>
            <p className="text-sm text-muted">Identificando o tipo de tarefa e as ferramentas mais adequadas.</p>
          </div>
        </Card>
      )}

      {plan && (
        <div className="space-y-6 animate-fade-up">
          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="violet">{PROJECT_CATEGORIES.find((c) => c.id === plan.category)?.label ?? "Geral"}</Badge>
              <Badge>Planejamento — nada foi executado ainda</Badge>
            </div>
            <h2 className="mt-3 text-xl font-semibold text-white">{plan.projectName}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{plan.understanding}</p>
            {plan.questions.length > 0 && (
              <div className="mt-4 rounded-xl border border-line bg-white/[0.02] p-4">
                <p className="mb-2 flex items-center gap-2 text-sm font-medium text-fg"><HelpCircle className="h-4 w-4 text-violet-soft" /> Para refinar o plano</p>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
                  {plan.questions.map((q) => <li key={q}>{q}</li>)}
                </ul>
              </div>
            )}
          </Card>

          <section>
            <h3 className="mb-3 text-sm font-medium uppercase tracking-[0.12em] text-subtle">Plano de ação recomendado</h3>
            <ol className="relative space-y-3 border-l border-line-strong pl-6">
              {plan.steps.map((s, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[33px] flex h-6 w-6 items-center justify-center rounded-full border border-violet/40 bg-bg text-xs font-medium text-violet-soft">{i + 1}</span>
                  <p className="font-medium text-fg">{s.title}</p>
                  <p className="text-sm text-muted">{s.description}</p>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h3 className="text-sm font-medium uppercase tracking-[0.12em] text-subtle">Entregas sugeridas</h3>
                <p className="mt-1 text-sm text-muted">{generatedCount} de {plan.deliverables.length} geradas</p>
              </div>
              <Button onClick={saveAll} loading={saving} variant="secondary">
                {!saving && <FolderPlus className="h-4 w-4" />} Salvar como projeto
              </Button>
            </div>
            <div className="space-y-3">
              {plan.deliverables.map((d, i) => (
                <DeliverableCard key={`${d.toolId}-${i}`} d={d} onDone={(text) => setResults((r) => ({ ...r, [i]: text }))} />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function DeliverableCard({ d, onDone }: { d: Deliverable; onDone: (text: string) => void }) {
  const [module, toolId] = d.toolId.split("/") as [ToolModule, string];
  const tool = TOOLS.find((t) => t.module === module && t.id === toolId);
  const [open, setOpen] = useState(false);
  const { completion, complete, isLoading, error, stop } = useCompletion({
    api: "/api/generate",
    onFinish: (_prompt, text) => text && onDone(text),
  });
  const done = Boolean(completion) && !isLoading;
  const href = `/${module}?tool=${encodeURIComponent(toolId)}&prompt=${encodeURIComponent(d.prompt.slice(0, 1500))}`;

  function generate() {
    setOpen(true);
    complete(d.prompt, { body: { module, toolId, options: {} } });
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-violet/25 bg-violet/10 text-violet-soft">
            <Icon name={tool?.icon ?? "Sparkles"} className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 font-medium text-white">
              {d.title}
              {done ? (
                <Badge tone="success"><CheckCircle2 className="h-3 w-3" /> Gerado</Badge>
              ) : isLoading ? (
                <Badge tone="violet"><Loader2 className="h-3 w-3 animate-spin" /> Gerando</Badge>
              ) : (
                <Badge><CircleDashed className="h-3 w-3" /> Planejado</Badge>
              )}
            </p>
            <p className="mt-0.5 text-xs text-subtle">{MODULE_LABEL[module]} · {tool?.name}</p>
            <p className="mt-1.5 text-sm text-muted">{d.reason}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link href={href} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line-strong px-3 text-sm text-muted hover:text-fg">
            <ExternalLink className="h-3.5 w-3.5" /> Abrir na ferramenta
          </Link>
          {isLoading ? (
            <Button size="sm" variant="secondary" onClick={() => stop()}><Square className="h-3.5 w-3.5 fill-current" /> Parar</Button>
          ) : done ? (
            <Button size="sm" variant="secondary" onClick={() => setOpen((o) => !o)}>
              <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} /> {open ? "Ocultar" : "Ver resultado"}
            </Button>
          ) : (
            <Button size="sm" onClick={generate}><Wand2 className="h-3.5 w-3.5" /> Gerar agora</Button>
          )}
        </div>
      </div>
      {error && (
        <div className="border-t border-line px-4 py-3 text-sm text-red-200">
          {friendlyError(error)}{" "}
          <button onClick={generate} className="ml-2 inline-flex items-center gap-1 text-violet-soft hover:underline"><RotateCcw className="h-3 w-3" /> Tentar novamente</button>
        </div>
      )}
      {open && (completion || isLoading) && (
        <div className="border-t border-line bg-bg-2/40 p-4 sm:p-5">
          {tool?.output === "html" ? <HtmlPreview text={completion} streaming={isLoading} /> : completion ? <Markdown>{completion}</Markdown> : <p className="text-sm text-muted">Gerando…</p>}
          {done && (
            <div className="mt-4 flex flex-wrap gap-1 border-t border-line pt-3">
              <CopyButton text={completion} />
              <button onClick={generate} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted hover:bg-white/5 hover:text-fg"><RotateCcw className="h-3.5 w-3.5" /> Gerar novamente</button>
              <Link href={href} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted hover:bg-white/5 hover:text-fg">Refinar na ferramenta <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
