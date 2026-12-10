import {
  convertToModelMessages,
  createIdGenerator,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { z } from "zod";
import { getLanguageModel } from "@/lib/ai/provider";
import { guardAIRequest, jsonError, providerErrorMessage } from "@/lib/ai/guard";
import { chatInstructions } from "@/lib/ai/prompts";
import { MAX_PROMPT_CHARS } from "@/lib/validation";
import type { Json } from "@/lib/supabase/types";

export const maxDuration = 60;

const CONTEXT_MESSAGES = 40;

const bodySchema = z.object({
  id: z.string().uuid(),
  message: z.object({
    id: z.string().min(1).max(100),
    role: z.literal("user"),
    parts: z
      .array(z.object({ type: z.literal("text"), text: z.string().min(1).max(MAX_PROMPT_CHARS) }))
      .min(1)
      .max(4),
  }),
});

function titleFrom(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > 60 ? `${clean.slice(0, 57)}…` : clean || "Nova conversa";
}

export async function POST(req: Request) {
  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(await req.json());
  } catch {
    return jsonError(400, "INVALID_INPUT", "Mensagem inválida ou muito longa.");
  }

  const ai = getLanguageModel();
  if (!ai.ok) return jsonError(503, "AI_NOT_CONFIGURED", `A IA ainda não está configurada. ${ai.reason}`);

  const guard = await guardAIRequest("ai");
  if (!guard.ok) return guard.response;
  const { supabase, userId } = guard;

  // Conversa: precisa pertencer ao usuário (RLS) ou ser criada agora.
  const { data: existing } = await supabase
    .from("conversations")
    .select("id, title")
    .eq("id", body.id)
    .maybeSingle();

  let conversationTitle = existing?.title ?? "";
  if (!existing) {
    const firstText = body.message.parts.map((p) => p.text).join(" ");
    conversationTitle = titleFrom(firstText);
    const { error } = await supabase.from("conversations").insert({ id: body.id, title: conversationTitle });
    if (error) return jsonError(404, "CONVERSATION_NOT_FOUND", "Conversa não encontrada.");
  }

  // Histórico carregado do banco — o cliente não envia (nem pode forjar) o contexto.
  const { data: rows, error: historyError } = await supabase
    .from("messages")
    .select("id, role, parts, created_at")
    .eq("conversation_id", body.id)
    .order("created_at", { ascending: true });
  if (historyError) return jsonError(500, "HISTORY_ERROR", "Não foi possível carregar o histórico.");

  let previous: UIMessage[] = (rows ?? []).map((r) => ({
    id: r.id,
    role: r.role,
    parts: r.parts as UIMessage["parts"],
  }));

  const userMessage: UIMessage = body.message;
  const existingIndex = previous.findIndex((m) => m.id === userMessage.id);

  if (existingIndex >= 0) {
    // Regenerar: remove as respostas posteriores a esta mensagem.
    const toDelete = previous.slice(existingIndex + 1).map((m) => m.id);
    if (toDelete.length) await supabase.from("messages").delete().in("id", toDelete);
    previous = previous.slice(0, existingIndex);
  } else {
    const { error } = await supabase.from("messages").insert({
      id: userMessage.id,
      conversation_id: body.id,
      role: "user",
      parts: userMessage.parts as unknown as Json,
    });
    if (error) return jsonError(500, "SAVE_ERROR", "Não foi possível salvar sua mensagem.");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, response_style")
    .eq("id", userId)
    .maybeSingle();

  const contextMessages = [...previous.slice(-CONTEXT_MESSAGES), userMessage];

  const result = streamText({
    model: ai.model,
    instructions: chatInstructions(profile),
    messages: await convertToModelMessages(contextMessages),
    maxOutputTokens: 8000,
    abortSignal: req.signal,
  });

  // Garante que a resposta seja salva mesmo se o cliente desconectar.
  result.consumeStream();

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: [...previous, userMessage],
      generateMessageId: createIdGenerator({ prefix: "msg", size: 16 }),
      onError: (error) => providerErrorMessage(error),
      onEnd: async ({ responseMessage }) => {
        if (!responseMessage || responseMessage.role !== "assistant") return;
        const hasContent = responseMessage.parts.some((p) => p.type === "text" && p.text.trim());
        if (!hasContent) return;
        const textParts = responseMessage.parts.filter((p) => p.type === "text");
        await supabase.from("messages").insert({
          id: responseMessage.id,
          conversation_id: body.id,
          role: "assistant",
          parts: textParts as unknown as Json,
        });
        // Atualiza updated_at (trigger) para ordenar o histórico.
        await supabase.from("conversations").update({ title: conversationTitle }).eq("id", body.id);
      },
    }),
  });
}
