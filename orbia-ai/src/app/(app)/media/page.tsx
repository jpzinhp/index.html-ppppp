import type { Metadata } from "next";
import { ModulePage } from "@/components/tools/ModulePage";

export const metadata: Metadata = { title: "ORBIA Media" };

export default function Page({ searchParams }: PageProps<"/media">) {
  return <ModulePage module="media" searchParams={searchParams} />;
}
