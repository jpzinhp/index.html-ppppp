import { createClient } from "@/lib/supabase/server";
import { jsonError } from "@/lib/ai/guard";

export const dynamic = "force-dynamic";

/**
 * Exporta os dados do próprio usuário em JSON (portabilidade — LGPD).
 * Todas as consultas usam a sessão do usuário, então o RLS garante que
 * apenas os dados dele sejam retornados.
 */
export async function GET() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return jsonError(401, "UNAUTHORIZED", "Faça login para exportar seus dados.");

  const [profile, subscription, projects, conversations, messages, generations] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("subscriptions").select("plan, status, created_at, updated_at").eq("user_id", user.id).maybeSingle(),
    supabase.from("projects").select("*").order("created_at"),
    supabase.from("conversations").select("*").order("created_at"),
    supabase.from("messages").select("id, conversation_id, role, parts, created_at").order("created_at"),
    supabase.from("saved_generations").select("*").order("created_at"),
  ]);
  const failed = [profile, subscription, projects, conversations, messages, generations].find((r) => r.error);
  if (failed) return jsonError(500, "EXPORT_FAILED", "Não foi possível exportar seus dados agora. Tente novamente.");

  const body = {
    exported_at: new Date().toISOString(),
    account: { id: user.id, email: user.email, created_at: user.created_at },
    profile: profile.data,
    subscription: subscription.data,
    projects: projects.data,
    conversations: conversations.data,
    messages: messages.data,
    saved_generations: generations.data,
  };
  const date = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="orbia-meus-dados-${date}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
