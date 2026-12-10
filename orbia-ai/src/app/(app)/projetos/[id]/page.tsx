import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProjectEditor } from "@/components/projects/ProjectEditor";
import { GenerationList } from "@/components/projects/GenerationList";
import { createClient } from "@/lib/supabase/server";
import { getProjectsLite } from "@/lib/data";
import { uuidSchema } from "@/lib/validation";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Projeto" };

export default async function ProjectPage({ params }: PageProps<"/projetos/[id]">) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();
  const supabase = await createClient();
  const { data: project } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  if (!project) notFound();
  const [{ data: gens }, projects] = await Promise.all([
    supabase
      .from("saved_generations")
      .select("id, title, module, tool, content, prompt, created_at, project_id")
      .eq("project_id", id)
      .order("created_at", { ascending: false }),
    getProjectsLite(),
  ]);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <Link href="/projetos" className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Meus projetos
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{project.name}</h1>
      <p className="mt-1 text-sm text-subtle">Criado em {formatDate(project.created_at)} · atualizado em {formatDate(project.updated_at)}</p>
      <div className="mt-6">
        <ProjectEditor key={project.updated_at} project={project} />
      </div>
      <section className="mt-10">
        <h2 className="mb-4 text-sm font-medium uppercase tracking-[0.12em] text-subtle">Resultados salvos ({gens?.length ?? 0})</h2>
        <GenerationList items={gens ?? []} projects={projects.map((p) => ({ id: p.id, name: p.name }))} emptyText="Nenhum resultado neste projeto ainda." />
      </section>
    </div>
  );
}
