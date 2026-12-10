import type { Metadata } from "next";
import { Plans } from "@/components/marketing/Plans";
import { getAllPlanLimits, getPlanInfo, getSessionUser } from "@/lib/data";

export const metadata: Metadata = { title: "Planos" };

export default async function PlansPage() {
  const [limits, user] = await Promise.all([getAllPlanLimits(), getSessionUser()]);
  const plan = user ? (await getPlanInfo()).plan : undefined;
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="text-sm font-medium uppercase tracking-[0.16em] text-violet-soft">Planos</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">Comece grátis. Cresça quando quiser.</h1>
        <p className="mt-4 text-muted">O plano Free já dá acesso às principais ferramentas. O Premium está em desenvolvimento e ainda não há cobranças.</p>
      </div>
      <Plans limits={limits} currentPlan={plan} />
      <p className="mx-auto mt-8 max-w-xl text-center text-xs text-subtle">Limites de uso são aplicados no servidor e renovados diariamente à meia-noite (UTC).</p>
    </section>
  );
}
