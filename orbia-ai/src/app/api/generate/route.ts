import { createUIMessageStreamResponse, streamText, toUIMessageStream } from "ai";
import { z } from "zod";
import { getLanguageModel } from "@/lib/ai/provider";
import { guardAIRequest, jsonError, providerErrorMessage } from "@/lib/ai/guard";
import { BASE_INSTRUCTIONS, TOOL_INSTRUCTIONS } from "@/lib/ai/prompts";
import { getTool, type ToolModule } from "@/lib/tools";
import { MAX_PROMPT_CHARS } from "@/lib/validation";

export const maxDuration = 60;

const bodySchema = z.object({
  prompt: z.string().trim().min(2, "Descreva o que você precisa.").max(MAX_PROMPT_CHARS),
  module: z.enum(["studio", "builder", "study", "business", "media"]),
  toolId: z.string().min(1).max(60),
  options: z.record(z.string(), z.string().max(60)).optional().default({}),
});

export async function POST(req: Request) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return jsonError(400, "INVALID_INPUT", parsed.error.issues[0]?.message ?? "Dados inválidos.");
  }
  const { prompt, module, toolId, options } = parsed.data;

  const tool = getTool(module as ToolModule, toolId);
  const instructions = TOOL_INSTRUCTIONS[`${module}/${toolId}`];
  if (!tool || !instructions || tool.output === "image" || tool.output === "flashcards") {
    return jsonError(404, "TOOL_NOT_FOUND", "Ferramenta não encontrada.");
  }

  // Apenas opções conhecidas e valores permitidos pelo catálogo.
  const optionLines: string[] = [];
  for (const opt of tool.options ?? []) {
    const value = options[opt.key];
    const safe = value && opt.choices.includes(value) ? value : opt.default;
    optionLines.push(`${opt.label}: ${safe}`);
  }

  const ai = getLanguageModel();
  if (!ai.ok) return jsonError(503, "AI_NOT_CONFIGURED", `A IA ainda não está configurada. ${ai.reason}`);

  const guard = await guardAIRequest("ai");
  if (!guard.ok) return guard.response;
  if (tool.premium && guard.plan !== "premium") {
    return jsonError(403, "PREMIUM_ONLY", "Esta ferramenta faz parte do plano Premium (em breve).");
  }

  const result = streamText({
    model: ai.model,
    instructions: `${BASE_INSTRUCTIONS}\nFerramenta: ${tool.name}.\n${instructions}`,
    prompt: [
      optionLines.length ? `Preferências:\n${optionLines.join("\n")}` : "",
      `Pedido do usuário:\n"""\n${prompt}\n"""`,
    ]
      .filter(Boolean)
      .join("\n\n"),
    maxOutputTokens: tool.output === "html" ? 16000 : 6000,
    abortSignal: req.signal,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      onError: (error) => providerErrorMessage(error),
    }),
  });
}
