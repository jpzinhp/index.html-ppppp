"use client";

import { useMemo, useState } from "react";
import { Info } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input, Label } from "@/components/ui/Field";
import { CopyButton } from "@/components/ui/CopyButton";
import { SaveToProjectButton } from "@/components/projects/SaveToProject";
import { brl } from "@/lib/format";

type Field = { key: keyof State; label: string; suffix: string; hint: string; step?: string };
type State = {
  unitCost: number;
  variableCost: number;
  feesPct: number;
  taxPct: number;
  fixedMonthly: number;
  marginPct: number;
  monthlySales: number;
};

const FIELDS: Field[] = [
  { key: "unitCost", label: "Custo do produto por unidade", suffix: "R$", hint: "Matéria-prima, compra do fornecedor…", step: "0.01" },
  { key: "variableCost", label: "Outros custos por unidade", suffix: "R$", hint: "Embalagem, frete subsidiado…", step: "0.01" },
  { key: "feesPct", label: "Taxas de venda", suffix: "%", hint: "Cartão, marketplace, comissão", step: "0.1" },
  { key: "taxPct", label: "Impostos sobre a venda", suffix: "%", hint: "Ex.: alíquota do seu regime tributário", step: "0.1" },
  { key: "fixedMonthly", label: "Custos fixos mensais", suffix: "R$", hint: "Aluguel, internet, pró-labore, ferramentas", step: "0.01" },
  { key: "marginPct", label: "Margem de lucro desejada", suffix: "%", hint: "Lucro líquido sobre o preço", step: "0.1" },
  { key: "monthlySales", label: "Vendas estimadas por mês", suffix: "un.", hint: "Quantidade que você espera vender", step: "1" },
];

export function PriceSimulator() {
  const [s, setS] = useState<State>({ unitCost: 35, variableCost: 5, feesPct: 5, taxPct: 6, fixedMonthly: 2500, marginPct: 15, monthlySales: 150 });

  const r = useMemo(() => {
    const unitVar = s.unitCost + s.variableCost;
    const fixedPerUnit = s.monthlySales > 0 ? s.fixedMonthly / s.monthlySales : 0;
    const pctOnPrice = (s.feesPct + s.taxPct + s.marginPct) / 100;
    const valid = pctOnPrice < 1;
    const price = valid ? (unitVar + fixedPerUnit) / (1 - pctOnPrice) : NaN;
    const contribution = price - unitVar - price * ((s.feesPct + s.taxPct) / 100);
    const breakEven = contribution > 0 ? Math.ceil(s.fixedMonthly / contribution) : NaN;
    const monthlyRevenue = price * s.monthlySales;
    const monthlyProfit = contribution * s.monthlySales - s.fixedMonthly;
    const markup = unitVar > 0 ? price / unitVar : NaN;
    return { valid, unitVar, fixedPerUnit, price, contribution, breakEven, monthlyRevenue, monthlyProfit, markup };
  }, [s]);

  const summary = r.valid
    ? `# Simulação de preço (estimativa educativa)

| Item | Valor |
|---|---|
| Custo variável por unidade | ${brl.format(r.unitVar)} |
| Rateio de custos fixos por unidade | ${brl.format(r.fixedPerUnit)} |
| **Preço sugerido** | **${brl.format(r.price)}** |
| Markup sobre custo variável | ${r.markup.toFixed(2)}x |
| Margem de contribuição por unidade | ${brl.format(r.contribution)} |
| Ponto de equilíbrio | ${Number.isFinite(r.breakEven) ? `${r.breakEven} unidades/mês` : "não atingível"} |
| Faturamento mensal estimado | ${brl.format(r.monthlyRevenue)} |
| Lucro mensal estimado | ${brl.format(r.monthlyProfit)} |

Premissas: taxas ${s.feesPct}%, impostos ${s.taxPct}%, margem desejada ${s.marginPct}%, custos fixos ${brl.format(s.fixedMonthly)}/mês, ${s.monthlySales} vendas/mês.

> Valores são estimativas para fins educativos, baseadas apenas nos dados informados. Consulte um contador para decisões reais.`
    : "";

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/10 p-3 text-sm text-amber-100">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
        Simulador educativo: todos os resultados são <strong>estimativas</strong> calculadas a partir dos números que você informar. Não substitui a orientação de um contador.
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3 p-4 sm:p-5">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <Label htmlFor={`sim-${f.key}`}>{f.label}</Label>
              <div className="relative">
                <Input
                  id={`sim-${f.key}`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={f.step}
                  value={Number.isFinite(s[f.key]) ? s[f.key] : ""}
                  onChange={(e) => setS((x) => ({ ...x, [f.key]: Math.max(0, Number(e.target.value) || 0) }))}
                  className="pr-12"
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-subtle">{f.suffix}</span>
              </div>
              <p className="mt-1 text-xs text-subtle">{f.hint}</p>
            </div>
          ))}
        </Card>
        <Card className="h-fit p-4 sm:p-5 lg:sticky lg:top-6">
          {!r.valid ? (
            <p className="text-sm text-red-200">A soma de taxas, impostos e margem precisa ser menor que 100% para calcular um preço.</p>
          ) : (
            <>
              <p className="text-xs uppercase tracking-[0.12em] text-subtle">Preço sugerido (estimativa)</p>
              <p className="mt-1 text-4xl font-semibold tracking-tight text-white">{brl.format(r.price)}</p>
              <dl className="mt-5 divide-y divide-line text-sm">
                {[
                  ["Custo variável por unidade", brl.format(r.unitVar)],
                  ["Rateio de custos fixos por unidade", brl.format(r.fixedPerUnit)],
                  ["Markup sobre custo variável", `${r.markup.toFixed(2)}x`],
                  ["Margem de contribuição por unidade", brl.format(r.contribution)],
                  ["Ponto de equilíbrio", Number.isFinite(r.breakEven) ? `${r.breakEven} un./mês` : "não atingível"],
                  ["Faturamento mensal estimado", brl.format(r.monthlyRevenue)],
                  ["Lucro mensal estimado", brl.format(r.monthlyProfit)],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="text-muted">{k}</dt>
                    <dd className="font-medium text-fg">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex flex-wrap gap-1 border-t border-line pt-3">
                <CopyButton text={summary} label="Copiar resumo" />
                <SaveToProjectButton module="business" tool="simulador-precos" title="Simulação de preço" content={summary} variant="secondary" />
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
