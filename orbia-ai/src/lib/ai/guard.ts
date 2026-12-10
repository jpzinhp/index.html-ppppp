import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { PlanId } from "@/lib/supabase/types";

export function jsonError(status: number, code: string, message: string) {
  return Response.json({ error: { code, message } }, { status });
}

const QUOTA_MESSAGES: Record<string, string> = {
  RATE_LIMITED: "Muitas solicitações em pouco tempo. Aguarde alguns segundos e tente novamente.",
  DAILY_LIMIT_REACHED: "Você atingiu o limite diário do seu plano. O limite é renovado à meia-noite (UTC).",
};

type GuardOk = {
  ok: true;
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
  plan: PlanId;
  remaining: number;
};
type GuardFail = { ok: false; response: Response };

/**
 * Autentica o usuário pelo cookie de sessão (verificado no servidor) e
 * consome uma unidade da cota no banco. Nada vindo do cliente é usado
 * para decidir quem é o usuário ou qual é o limite dele.
 */
export async function guardAIRequest(kind: "ai" | "image" = "ai"): Promise<GuardOk | GuardFail> {
  if (!isSupabaseConfigured) {
    return { ok: false, response: jsonError(503, "SUPABASE_NOT_CONFIGURED", "Autenticação não configurada.") };
  }
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (claimsError || !userId) {
    return { ok: false, response: jsonError(401, "UNAUTHORIZED", "Sua sessão expirou. Entre novamente.") };
  }

  const { data, error } = await supabase.rpc("consume_quota", { p_kind: kind });
  if (error || !data?.[0]) {
    console.error("consume_quota error", error);
    return { ok: false, response: jsonError(500, "QUOTA_ERROR", "Não foi possível verificar seu limite de uso.") };
  }
  const quota = data[0];
  if (!quota.allowed) {
    const status = quota.reason === "RATE_LIMITED" ? 429 : 402;
    return {
      ok: false,
      response: jsonError(status, quota.reason, QUOTA_MESSAGES[quota.reason] ?? "Limite atingido."),
    };
  }
  return { ok: true, supabase, userId, plan: quota.plan, remaining: quota.remaining };
}

/** Mensagem amigável para erros do provider, sem vazar detalhes internos. */
export function providerErrorMessage(error: unknown) {
  console.error("AI provider error", error);
  return "A IA não conseguiu responder agora. Tente novamente em instantes.";
}
