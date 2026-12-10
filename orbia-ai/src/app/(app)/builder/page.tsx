import type { Metadata } from "next";
import { ModulePage } from "@/components/tools/ModulePage";

export const metadata: Metadata = { title: "ORBIA Builder" };

export default function Page({ searchParams }: PageProps<"/builder">) {
  return <ModulePage module="builder" searchParams={searchParams} note="O Builder gera código e protótipos para você revisar e usar. Ele não publica sites nem cria aplicativos completos automaticamente." />;
}
