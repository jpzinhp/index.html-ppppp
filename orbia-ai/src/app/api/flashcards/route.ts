import { generateText, Output } from "ai";
import { z } from "zod";
import { getLanguageModel } from "@/lib/ai/provider";
import { guardAIRequest, jsonError, providerErrorMessage } from "@/lib/ai/guard";
import { flashcardsInstructions } from "@/lib/ai/prompts";
import { getTool } from "@/lib/tools";

export const maxDuration = 60;

const bodySchema = z.object({
  prompt: z.string().trim().min(2).max(2000),
  options: z.record(z.string(), z.string().max(60)).optional().default({}),
});

const flashcardsSchema = z.object({
  title: z.string().describe("Título curto do conjunto de flashcards"),
  cards: z
    .array(z.object({ front: z.string().describe("Pergunta"), back: z.string().describe("Resposta") }))
    .min(1)
    .max(20),
});

export type FlashcardsResult = z.infer<typeof flashcardsSchema>;

export async function POST(req: Request) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "INVALID_INPUT", "Informe o assunto dos flashcards.");

  const tool = getTool("study", "flashcards")!;
  const level = tool.options?.find((o) => o.key === "nivel");
  const qty = tool.options?.find((o) => o.key === "quantidade");
  const nivel = level?.choices.includes(parsed.data.options.nivel ?? "") ? parsed.data.options.nivel : level?.default;
  const quantidade = qty?.choices.includes(parsed.data.options.quantidade ?? "")
    ? parsed.data.options.quantidade
    : qty?.default;

  const ai = getLanguageModel();
  if (!ai.ok) return jsonError(503, "AI_NOT_CONFIGURED", `A IA ainda não está configurada. ${ai.reason}`);

  const guard = await guardAIRequest("ai");
  if (!guard.ok) return guard.response;

  try {
    const { output } = await generateText({
      model: ai.model,
      instructions: flashcardsInstructions(),
      output: Output.object({ schema: flashcardsSchema }),
      prompt: `Nível: ${nivel}\nQuantidade de cartões: ${quantidade}\nAssunto:\n"""\n${parsed.data.prompt}\n"""`,
      maxOutputTokens: 6000,
      abortSignal: req.signal,
    });
    return Response.json(output);
  } catch (error) {
    return jsonError(502, "AI_ERROR", providerErrorMessage(error));
  }
}
