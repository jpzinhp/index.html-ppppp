"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generationInputSchema, profileInputSchema, projectInputSchema, uuidSchema } from "@/lib/validation";

export type ActionResult<T = undefined> = { ok: true; data?: T; message?: string } | { ok: false; error: string };

/** Garante sessão válida no servidor. RLS faz o resto. */
async function authed() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("UNAUTHORIZED");
  return { supabase, user: data.user };
}

function dbError(error: { message?: string } | null, fallback: string): ActionResult<never> {
  if (error?.message?.includes("PROJECT_LIMIT_REACHED")) {
    return { ok: false, error: "Você atingiu o limite de projetos do seu plano. Exclua um projeto ou aguarde o Premium." };
  }
  if (error) console.error(error);
  return { ok: false, error: fallback };
}

// ---------------------------------------------------------------- PROJECTS

export async function createProject(input: z.input<typeof projectInputSchema>): Promise<ActionResult<{ id: string }>> {
  const parsed = projectInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  const { supabase } = await authed();
  const { data, error } = await supabase
    .from("projects")
    .insert({ ...parsed.data, description: parsed.data.description || null })
    .select("id")
    .single();
  if (error || !data) return dbError(error, "Não foi possível criar o projeto.");
  revalidatePath("/projetos");
  revalidatePath("/dashboard");
  return { ok: true, data: { id: data.id } };
}

export async function updateProject(
  id: string,
  input: z.input<typeof projectInputSchema> & { notes?: string },
): Promise<ActionResult> {
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: "Projeto inválido." };
  const parsed = projectInputSchema.extend({ notes: z.string().max(50000).optional() }).safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  const { supabase } = await authed();
  const { error, count } = await supabase
    .from("projects")
    .update({ ...parsed.data, description: parsed.data.description || null }, { count: "exact" })
    .eq("id", id);
  if (error || !count) return dbError(error, "Não foi possível salvar o projeto.");
  revalidatePath(`/projetos/${id}`);
  revalidatePath("/projetos");
  return { ok: true, message: "Projeto salvo." };
}

export async function toggleFavorite(id: string, value: boolean): Promise<ActionResult> {
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: "Projeto inválido." };
  const { supabase } = await authed();
  const { error } = await supabase.from("projects").update({ is_favorite: Boolean(value) }).eq("id", id);
  if (error) return dbError(error, "Não foi possível atualizar o favorito.");
  revalidatePath("/projetos");
  revalidatePath(`/projetos/${id}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteProject(id: string): Promise<ActionResult> {
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: "Projeto inválido." };
  const { supabase } = await authed();
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return dbError(error, "Não foi possível excluir o projeto.");
  revalidatePath("/projetos");
  revalidatePath("/dashboard");
  return { ok: true };
}

// ------------------------------------------------------------- GENERATIONS

export async function saveGeneration(
  input: z.input<typeof generationInputSchema>,
): Promise<ActionResult<{ id: string; projectId: string | null }>> {
  const parsed = generationInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Não foi possível salvar este resultado." };
  const { supabase } = await authed();
  let projectId = parsed.data.projectId ?? null;

  if (!projectId && parsed.data.newProjectName) {
    const { data, error } = await supabase
      .from("projects")
      .insert({ name: parsed.data.newProjectName, category: "geral" })
      .select("id")
      .single();
    if (error || !data) return dbError(error, "Não foi possível criar o projeto.");
    projectId = data.id;
  }

  const { data, error } = await supabase
    .from("saved_generations")
    .insert({
      module: parsed.data.module,
      tool: parsed.data.tool,
      title: parsed.data.title,
      prompt: parsed.data.prompt ?? null,
      content: parsed.data.content,
      project_id: projectId,
    })
    .select("id")
    .single();
  if (error || !data) return dbError(error, "Não foi possível salvar o resultado.");

  if (projectId) {
    // Atualiza updated_at do projeto.
    await supabase.from("projects").update({ status: "ativo" }).eq("id", projectId).eq("status", "pausado");
    revalidatePath(`/projetos/${projectId}`);
  }
  revalidatePath("/historico");
  revalidatePath("/projetos");
  return { ok: true, data: { id: data.id, projectId }, message: "Resultado salvo." };
}

export async function moveGeneration(id: string, projectId: string | null): Promise<ActionResult> {
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: "Item inválido." };
  if (projectId !== null && !uuidSchema.safeParse(projectId).success) return { ok: false, error: "Projeto inválido." };
  const { supabase } = await authed();
  const { error } = await supabase.from("saved_generations").update({ project_id: projectId }).eq("id", id);
  if (error) return dbError(error, "Não foi possível mover o item.");
  revalidatePath("/historico");
  revalidatePath("/projetos", "layout");
  return { ok: true };
}

export async function deleteGeneration(id: string): Promise<ActionResult> {
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: "Item inválido." };
  const { supabase } = await authed();
  const { error } = await supabase.from("saved_generations").delete().eq("id", id);
  if (error) return dbError(error, "Não foi possível excluir o item.");
  revalidatePath("/historico");
  revalidatePath("/projetos", "layout");
  return { ok: true };
}

// ----------------------------------------------------------- CONVERSATIONS

export async function renameConversation(id: string, title: string): Promise<ActionResult> {
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: "Conversa inválida." };
  const clean = z.string().trim().min(1, "O título não pode ficar vazio.").max(120).safeParse(title);
  if (!clean.success) return { ok: false, error: clean.error.issues[0]?.message ?? "Título inválido." };
  const { supabase } = await authed();
  const { error } = await supabase.from("conversations").update({ title: clean.data }).eq("id", id);
  if (error) return dbError(error, "Não foi possível renomear.");
  revalidatePath("/chat", "layout");
  revalidatePath("/historico");
  return { ok: true };
}

export async function deleteConversation(id: string): Promise<ActionResult> {
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: "Conversa inválida." };
  const { supabase } = await authed();
  const { error } = await supabase.from("conversations").delete().eq("id", id);
  if (error) return dbError(error, "Não foi possível excluir a conversa.");
  revalidatePath("/chat", "layout");
  revalidatePath("/historico");
  revalidatePath("/dashboard");
  return { ok: true };
}

// ----------------------------------------------------------------- PROFILE

export async function updateProfile(input: z.input<typeof profileInputSchema>): Promise<ActionResult> {
  const parsed = profileInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  const { supabase, user } = await authed();
  const { error } = await supabase
    .from("profiles")
    .update({ ...parsed.data, full_name: parsed.data.full_name || null })
    .eq("id", user.id);
  if (error) return dbError(error, "Não foi possível salvar o perfil.");
  if (parsed.data.full_name) await supabase.auth.updateUser({ data: { full_name: parsed.data.full_name } });
  revalidatePath("/", "layout");
  return { ok: true, message: "Perfil atualizado." };
}

export async function deleteAllMyData(confirmation: string): Promise<ActionResult> {
  if (confirmation !== "EXCLUIR") return { ok: false, error: 'Digite EXCLUIR para confirmar.' };
  const { supabase, user } = await authed();
  const results = await Promise.all([
    supabase.from("conversations").delete().eq("user_id", user.id),
    supabase.from("saved_generations").delete().eq("user_id", user.id),
    supabase.from("projects").delete().eq("user_id", user.id),
  ]);
  const failed = results.find((r) => r.error);
  if (failed) return dbError(failed.error, "Não foi possível excluir todos os dados.");
  revalidatePath("/", "layout");
  return { ok: true, message: "Suas conversas, projetos e resultados foram excluídos." };
}

export async function deleteAccount(confirmation: string): Promise<ActionResult> {
  if (confirmation !== "EXCLUIR") return { ok: false, error: 'Digite EXCLUIR para confirmar.' };
  const { supabase, user } = await authed();
  const admin = createAdminClient();
  if (!admin) {
    return {
      ok: false,
      error: "A exclusão automática de conta não está habilitada nesta instalação. Entre em contato com o suporte.",
    };
  }
  // A identidade vem da sessão verificada acima, nunca de um parâmetro do cliente.
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return dbError(error, "Não foi possível excluir a conta.");
  await supabase.auth.signOut();
  redirect("/?conta=excluida");
}

export async function listProjectsForPicker(): Promise<{ id: string; name: string }[]> {
  const { supabase } = await authed();
  const { data } = await supabase.from("projects").select("id, name").order("updated_at", { ascending: false }).limit(100);
  return data ?? [];
}

const onePlanSchema = z.object({
  projectName: z.string().trim().min(1).max(120),
  category: z.enum(["geral", "negocio", "marca", "conteudo", "estudo", "desenvolvimento", "pessoal"]),
  goal: z.string().trim().max(4000),
  planMarkdown: z.string().max(50000),
  generations: z
    .array(
      z.object({
        module: z.enum(["studio", "builder", "study", "business", "media"]),
        tool: z.string().max(60),
        title: z.string().trim().min(1).max(160),
        prompt: z.string().max(8000),
        content: z.string().min(1).max(200000),
      }),
    )
    .max(10),
});

/** ORBIA ONE: cria um projeto com o plano e salva as entregas já geradas. */
export async function saveOnePlan(input: z.input<typeof onePlanSchema>): Promise<ActionResult<{ projectId: string }>> {
  const parsed = onePlanSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Não foi possível salvar o plano." };
  const { supabase } = await authed();
  const d = parsed.data;
  const { data: project, error } = await supabase
    .from("projects")
    .insert({ name: d.projectName, category: d.category, description: d.goal.slice(0, 2000), notes: d.planMarkdown })
    .select("id")
    .single();
  if (error || !project) return dbError(error, "Não foi possível criar o projeto.");

  const rows = [
    { module: "one" as const, tool: "plano", title: `Plano: ${d.projectName}`.slice(0, 160), prompt: d.goal, content: d.planMarkdown, project_id: project.id },
    ...d.generations.map((g) => ({ ...g, project_id: project.id })),
  ];
  const { error: genError } = await supabase.from("saved_generations").insert(rows);
  if (genError) return dbError(genError, "Projeto criado, mas não foi possível salvar as entregas.");
  revalidatePath("/projetos");
  revalidatePath("/dashboard");
  revalidatePath("/historico");
  return { ok: true, data: { projectId: project.id } };
}
