"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl, isSupabaseConfigured } from "@/lib/env";
import { safeNext } from "@/lib/safe-redirect";

export type AuthState =
  | {
      error?: string;
      message?: string;
      /** Valores não sensíveis devolvidos ao formulário (React reseta o form após a action). */
      fields?: { name?: string; email?: string; terms?: boolean };
    }
  | undefined;

function keep(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").slice(0, 120),
    email: String(formData.get("email") ?? "").slice(0, 254),
    terms: formData.get("terms") === "on",
  };
}

const NOT_CONFIGURED = "A autenticação ainda não foi configurada (variáveis do Supabase ausentes).";

async function siteUrl() {
  const h = await headers();
  const origin = h.get("origin") ?? (h.get("host") ? `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}` : undefined);
  return getSiteUrl(origin ?? undefined);
}

const emailSchema = z.string().trim().toLowerCase().email("Informe um e-mail válido.").max(254);
const passwordSchema = z
  .string()
  .min(8, "A senha precisa ter pelo menos 8 caracteres.")
  .max(72, "A senha pode ter no máximo 72 caracteres.")
  .regex(/[A-Za-z]/, "A senha precisa ter pelo menos uma letra.")
  .regex(/[0-9]/, "A senha precisa ter pelo menos um número.");

function translateAuthError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "E-mail ou senha incorretos.";
  if (m.includes("email not confirmed")) return "Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.";
  if (m.includes("already registered") || m.includes("already been registered")) return "Este e-mail já está cadastrado.";
  if (m.includes("rate limit") || m.includes("too many")) return "Muitas tentativas. Aguarde alguns minutos.";
  if (m.includes("weak") || m.includes("pwned")) return "Senha fraca ou exposta em vazamentos. Escolha outra.";
  if (m.includes("same password") || m.includes("different from the old")) return "A nova senha deve ser diferente da atual.";
  return "Não foi possível concluir. Tente novamente.";
}

export async function signInWithPassword(_: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured) return { error: NOT_CONFIGURED };
  const parsed = z
    .object({ email: emailSchema, password: z.string().min(1, "Informe sua senha.").max(72) })
    .safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message, fields: keep(formData) };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: translateAuthError(error.message), fields: keep(formData) };
  redirect(safeNext(formData.get("next") as string | null));
}

export async function signUp(_: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured) return { error: NOT_CONFIGURED };
  const parsed = z
    .object({
      name: z.string().trim().min(2, "Informe seu nome.").max(120),
      email: emailSchema,
      password: passwordSchema,
      terms: z.literal("on", { message: "Aceite os termos de uso e a política de privacidade." }),
    })
    .safeParse({
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      terms: formData.get("terms"),
    });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message, fields: keep(formData) };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.name },
      emailRedirectTo: `${await siteUrl()}/auth/callback?next=/dashboard`,
    },
  });
  if (error) return { error: translateAuthError(error.message), fields: keep(formData) };
  if (data.session) redirect("/dashboard");
  return { message: "Conta criada! Enviamos um link de confirmação para o seu e-mail." };
}

export async function signInWithGoogle(formData: FormData) {
  if (!isSupabaseConfigured) redirect(`/login?erro=${encodeURIComponent(NOT_CONFIGURED)}`);
  const next = safeNext(formData.get("next") as string | null);
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${await siteUrl()}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) {
    redirect(`/login?erro=${encodeURIComponent("Login com Google indisponível no momento.")}`);
  }
  redirect(data.url);
}

export async function requestPasswordReset(_: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured) return { error: NOT_CONFIGURED };
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message, fields: keep(formData) };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${await siteUrl()}/auth/callback?next=/redefinir-senha`,
  });
  if (error && error.message.toLowerCase().includes("rate")) return { error: translateAuthError(error.message) };
  // Mesma resposta exista ou não a conta (evita enumeração de e-mails).
  return { message: "Se houver uma conta com este e-mail, você receberá um link para redefinir a senha." };
}

export async function updatePassword(_: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured) return { error: NOT_CONFIGURED };
  const password = passwordSchema.safeParse(formData.get("password"));
  if (!password.success) return { error: password.error.issues[0]?.message };
  if (formData.get("password") !== formData.get("confirm")) return { error: "As senhas não coincidem." };

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return { error: "Link expirado. Solicite uma nova recuperação de senha." };
  const { error } = await supabase.auth.updateUser({ password: password.data });
  if (error) return { error: translateAuthError(error.message) };
  return { message: "Senha atualizada com sucesso." };
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/login");
}
