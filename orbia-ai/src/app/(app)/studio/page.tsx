import type { Metadata } from "next";
import { ModulePage } from "@/components/tools/ModulePage";

export const metadata: Metadata = { title: "ORBIA Studio" };

export default function Page({ searchParams }: PageProps<"/studio">) {
  return <ModulePage module="studio" searchParams={searchParams} />;
}
