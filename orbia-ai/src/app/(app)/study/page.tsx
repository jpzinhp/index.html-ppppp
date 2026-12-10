import type { Metadata } from "next";
import { ModulePage } from "@/components/tools/ModulePage";

export const metadata: Metadata = { title: "ORBIA Study" };

export default function Page({ searchParams }: PageProps<"/study">) {
  return <ModulePage module="study" searchParams={searchParams} note="Um tutor que explica, pergunta e revisa com você. O objetivo é aprender, não apenas copiar respostas." />;
}
