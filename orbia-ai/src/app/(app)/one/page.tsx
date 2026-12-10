import type { Metadata } from "next";
import { Orbit } from "lucide-react";
import { PageHeader } from "@/components/ui/Card";
import { OneView } from "@/components/tools/OneView";

export const metadata: Metadata = { title: "ORBIA ONE" };

export default async function OnePage({ searchParams }: PageProps<"/one">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 4000) : "";
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <PageHeader
        title="ORBIA ONE"
        description="Diga o seu objetivo. A ORBIA ONE entende o que você quer, monta um plano e indica as ferramentas certas para gerar cada entrega."
        icon={<Orbit className="h-5 w-5" />}
      />
      <OneView initialGoal={q} />
    </div>
  );
}
