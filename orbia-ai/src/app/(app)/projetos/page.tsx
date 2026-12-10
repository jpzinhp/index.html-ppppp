import type { Metadata } from "next";
import { FolderKanban } from "lucide-react";
import { PageHeader } from "@/components/ui/Card";
import { NewProjectButton } from "@/components/projects/ProjectForm";
import { ProjectsGrid } from "@/components/projects/ProjectsGrid";
import { createClient } from "@/lib/supabase/server";
import { getPlanInfo } from "@/lib/data";

export const metadata: Metadata = { title: "Meus projetos" };

export default async function ProjectsPage() {
  const supabase = await createClient();
  const [{ data: projects }, { data: gens }, plan] = await Promise.all([
    supabase.from("projects").select("id, name, description, category, status, is_favorite, updated_at").order("updated_at", { ascending: false }),
    supabase.from("saved_generations").select("project_id").not("project_id", "is", null),
    getPlanInfo(),
  ]);
  const counts = new Map<string, number>();
  gens?.forEach((g) => g.project_id && counts.set(g.project_id, (counts.get(g.project_id) ?? 0) + 1));
  const max = plan.limits?.max_projects ?? 0;
  const atLimit = max > 0 && plan.projectCount >= max;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <PageHeader
        title="Meus projetos"
        description={max ? `Você está usando ${plan.projectCount} de ${max} projetos do plano ${plan.plan === "premium" ? "Premium" : "Free"}.` : "Organize ideias e resultados da IA."}
        icon={<FolderKanban className="h-5 w-5" />}
        actions={<NewProjectButton disabled={atLimit} limitText={atLimit ? "Limite de projetos do plano atingido." : undefined} />}
      />
      <ProjectsGrid projects={(projects ?? []).map((p) => ({ ...p, generations: counts.get(p.id) ?? 0 }))} />
    </div>
  );
}
