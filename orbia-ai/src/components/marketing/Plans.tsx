import Link from "next/link";
import { Check, Crown } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Card";
import type { PlanLimitsRow } from "@/lib/supabase/types";
import { cn } from "@/lib/cn";

const DEFAULTS = {
  free: { daily_ai_requests: 30, max_projects: 5, daily_image_requests: 0 },
  premium: { daily_ai_requests: 500, max_projects: 200, daily_image_requests: 50 },
};

export function Plans({ limits, currentPlan }: { limits?: PlanLimitsRow[]; currentPlan?: string }) {
  const free = limits?.find((l) => l.plan === "free") ?? DEFAULTS.free;
  const premium = limits?.find((l) => l.plan === "premium") ?? DEFAULTS.premium;

  const plans = [
    {
      id: "free",
      name: "Free",
      price: "R$ 0",
      period: "para sempre",
      description: "Para conhecer a ORBIA e tirar suas ideias do papel.",
      features: [
        `${free.daily_ai_requests} usos de IA por dia`,
        "ORBIA Chat com histórico salvo",
        "ORBIA ONE: objetivos viram planos",
        "Ferramentas de Studio, Builder, Study, Business e Media",
        `Até ${free.max_projects} projetos`,
        "Simulador educativo de preços",
      ],
    },
    {
      id: "premium",
      name: "Premium",
      price: "Em breve",
      period: "",
      description: "Para quem cria todos os dias e precisa de mais capacidade.",
      features: [
        `${premium.daily_ai_requests} usos de IA por dia`,
        `Até ${premium.max_projects} projetos`,
        `Geração de imagens (${premium.daily_image_requests}/dia)`,
        "Ferramentas e recursos avançados",
        "Prioridade em novidades",
      ],
    },
  ];

  return (
    <div className="mx-auto grid max-w-4xl gap-4 md:grid-cols-2">
      {plans.map((p) => {
        const highlight = p.id === "premium";
        const current = currentPlan === p.id;
        return (
          <div key={p.id} className={cn("relative flex flex-col rounded-3xl border p-6 sm:p-8", highlight ? "border-violet/40 bg-gradient-to-b from-violet/[0.12] to-surface/60 ring-glow" : "border-line bg-surface/60")}>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
                {highlight && <Crown className="h-4 w-4 text-violet-soft" />} {p.name}
              </h3>
              {current ? <Badge tone="success">Seu plano</Badge> : highlight ? <Badge tone="violet">Em breve</Badge> : null}
            </div>
            <p className="mt-2 text-sm text-muted">{p.description}</p>
            <p className="mt-6 text-4xl font-semibold tracking-tight text-white">
              {p.price} {p.period && <span className="text-base font-normal text-subtle">{p.period}</span>}
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-fg/90">
                  <Check className={cn("mt-0.5 h-4 w-4 shrink-0", highlight ? "text-violet-soft" : "text-success")} /> {f}
                </li>
              ))}
            </ul>
            <div className="mt-8 pt-2">
              {highlight ? (
                <span className={buttonClass("secondary", "lg", "w-full cursor-not-allowed opacity-70")} aria-disabled="true">Disponível em breve</span>
              ) : current ? (
                <Link href="/dashboard" className={buttonClass("outline", "lg", "w-full")}>Ir para o dashboard</Link>
              ) : (
                <Link href="/cadastro" className={buttonClass("primary", "lg", "w-full")}>Começar gratuitamente</Link>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
