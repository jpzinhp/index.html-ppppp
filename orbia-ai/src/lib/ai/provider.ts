import "server-only";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGateway } from "@ai-sdk/gateway";
import { createOpenAI } from "@ai-sdk/openai";
import type { ImageModel, LanguageModel } from "ai";

/**
 * Provider de IA configurável por variáveis de ambiente (somente servidor).
 *
 *   AI_PROVIDER = gateway | anthropic | openai
 *   AI_MODEL    = id do modelo (padrão definido abaixo para gateway/anthropic)
 *   AI_GATEWAY_API_KEY | ANTHROPIC_API_KEY | OPENAI_API_KEY
 *   AI_BASE_URL = (opcional) URL base alternativa do provider (proxy compatível)
 *
 *   IMAGE_PROVIDER = gateway | openai   (opcional)
 *   IMAGE_MODEL    = id do modelo de imagem (obrigatório para ativar imagens)
 */
type Provider = "gateway" | "anthropic" | "openai";

const DEFAULT_MODELS: Partial<Record<Provider, string>> = {
  gateway: "anthropic/claude-opus-5.5",
  anthropic: "claude-opus-5-5",
};

function readProvider(value: string | undefined): Provider | null {
  if (value === "gateway" || value === "anthropic" || value === "openai") return value;
  return null;
}

function keyFor(provider: Provider) {
  switch (provider) {
    case "gateway":
      // Na Vercel, o AI Gateway também autentica via OIDC (VERCEL_OIDC_TOKEN), sem chave.
      return process.env.AI_GATEWAY_API_KEY || (process.env.VERCEL_OIDC_TOKEN ? "oidc" : undefined);
    case "anthropic":
      return process.env.ANTHROPIC_API_KEY;
    case "openai":
      return process.env.OPENAI_API_KEY;
  }
}

export type AIConfig =
  | { ok: true; provider: Provider; modelId: string; model: LanguageModel }
  | { ok: false; reason: string };

let cached: AIConfig | null = null;

export function getLanguageModel(): AIConfig {
  if (cached) return cached;
  const provider = readProvider(process.env.AI_PROVIDER ?? "gateway");
  if (!provider) {
    return (cached = { ok: false, reason: "AI_PROVIDER inválido. Use gateway, anthropic ou openai." });
  }
  const apiKey = keyFor(provider);
  if (!apiKey) {
    return (cached = { ok: false, reason: `Chave da API não configurada para o provider "${provider}".` });
  }
  const modelId = process.env.AI_MODEL || DEFAULT_MODELS[provider];
  if (!modelId) {
    return (cached = { ok: false, reason: "Defina AI_MODEL com o id do modelo a ser usado." });
  }

  const baseURL = process.env.AI_BASE_URL || undefined;
  let model: LanguageModel;
  if (provider === "gateway")
    model = createGateway({ apiKey: process.env.AI_GATEWAY_API_KEY || undefined, baseURL })(modelId);
  else if (provider === "anthropic") model = createAnthropic({ apiKey, baseURL })(modelId);
  else model = createOpenAI({ apiKey, baseURL })(modelId);

  return (cached = { ok: true, provider, modelId, model });
}

export type ImageConfig = { ok: true; model: ImageModel; modelId: string } | { ok: false; reason: string };

export function getImageModel(): ImageConfig {
  const modelId = process.env.IMAGE_MODEL;
  if (!modelId) return { ok: false, reason: "A geração de imagens ainda não está disponível nesta instalação." };
  const provider = process.env.IMAGE_PROVIDER ?? "gateway";
  if (provider === "gateway") {
    const apiKey = process.env.AI_GATEWAY_API_KEY || undefined;
    if (!apiKey && !process.env.VERCEL_OIDC_TOKEN)
      return { ok: false, reason: "AI_GATEWAY_API_KEY não configurada para imagens." };
    return { ok: true, modelId, model: createGateway({ apiKey }).imageModel(modelId) };
  }
  if (provider === "openai") {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return { ok: false, reason: "OPENAI_API_KEY não configurada para imagens." };
    return { ok: true, modelId, model: createOpenAI({ apiKey }).image(modelId) };
  }
  return { ok: false, reason: "IMAGE_PROVIDER inválido. Use gateway ou openai." };
}

export function isAIConfigured() {
  return getLanguageModel().ok;
}
export function isImageConfigured() {
  return getImageModel().ok;
}
