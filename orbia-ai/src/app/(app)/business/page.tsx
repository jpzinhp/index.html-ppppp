import type { Metadata } from "next";
import { ModulePage } from "@/components/tools/ModulePage";

export const metadata: Metadata = { title: "ORBIA Business" };

export default function Page({ searchParams }: PageProps<"/business">) {
  return <ModulePage module="business" searchParams={searchParams} note="Valores financeiros apresentados são estimativas, a menos que você informe dados reais." />;
}
