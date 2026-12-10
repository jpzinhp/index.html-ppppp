import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { PlanId, PlanLimitsRow, ProfileRow } from "@/lib/supabase/types";

export type SessionUser = {
  id: string;
  email: string | null;
  name: string;
  avatarUrl: string | null;
  provider: string | null;
};

/** Usuário autenticado verificado no servidor (getUser valida com o Auth). */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  // Lê cookies sempre: garante renderização dinâmica (nunca pré-renderiza páginas privadas).
  await cookies();
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  const u = data.user;
  const meta = u.user_metadata ?? {};
  return {
    id: u.id,
    email: u.email ?? null,
    name: (meta.full_name as string) || (meta.name as string) || u.email?.split("@")[0] || "Você",
    avatarUrl: (meta.avatar_url as string) || null,
    provider: (u.app_metadata?.provider as string) ?? null,
  };
});

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export const getProfile = cache(async (): Promise<ProfileRow | null> => {
  const user = await getSessionUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return data;
});

export type PlanInfo = {
  plan: PlanId;
  limits: PlanLimitsRow | null;
  usedToday: number;
  imagesToday: number;
  projectCount: number;
};

export const getPlanInfo = cache(async (): Promise<PlanInfo> => {
  const user = await getSessionUser();
  const empty: PlanInfo = { plan: "free", limits: null, usedToday: 0, imagesToday: 0, projectCount: 0 };
  if (!user) return empty;
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const [{ data: sub }, { data: limits }, { data: usage }, { count }] = await Promise.all([
    supabase.from("subscriptions").select("plan, status").eq("user_id", user.id).maybeSingle(),
    supabase.from("plan_limits").select("*"),
    supabase.from("usage_limits").select("ai_requests, image_requests").eq("user_id", user.id).eq("period_date", today).maybeSingle(),
    supabase.from("projects").select("id", { count: "exact", head: true }),
  ]);
  const plan: PlanId = sub && ["active", "trialing"].includes(sub.status) ? sub.plan : "free";
  return {
    plan,
    limits: limits?.find((l) => l.plan === plan) ?? null,
    usedToday: usage?.ai_requests ?? 0,
    imagesToday: usage?.image_requests ?? 0,
    projectCount: count ?? 0,
  };
});

export const getAllPlanLimits = cache(async (): Promise<PlanLimitsRow[]> => {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("plan_limits").select("*");
  return data ?? [];
});

export const getRecentConversations = cache(async (limit = 30) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("conversations")
    .select("id, title, updated_at")
    .order("updated_at", { ascending: false })
    .limit(limit);
  return data ?? [];
});

export const getProjectsLite = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("id, name, category, is_favorite, updated_at")
    .order("updated_at", { ascending: false })
    .limit(100);
  return data ?? [];
});
