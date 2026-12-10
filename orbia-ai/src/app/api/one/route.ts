import { generateText, Output } from "ai";
import { z } from "zod";
import { getLanguageModel } from "@/lib/ai/provider";
import { guardAIRequest, jsonError, providerErrorMessage } from "@/lib/ai/guard";
import { ONE_INSTRUCTIONS } from "@/lib/ai/prompts";
import { TOOLS } from "@/lib/tools";

export const maxDuration = 60;

const bodySchema = z.object({ goal: z.string().trim().min(3, "Descreva seu objetivo.").max(4000) });

const planSchema = z.object({
  category: z
    .enum(["negocio", "marca", "conteudo", "estudo", "desenvolvimento", "pessoal", "geral"])
    .describe("Categoria principal do objetivo"),
  projectName: z.string().describe("Nome curto sugerido para o projeto (até 60 caracteres)"),
  understanding: z.string().describe("Resumo em 2-3 frases do que o usuário quer alcançar"),
  questions: z.array(z.string()).max(4).describe("Perguntas úteis para refinar o objetivo (pode ser vazio)"),
  steps: z
    .array(z.object({ title: z.string(), description: z.string() }))
    .min(3)
    .max(8)
    .describe("Plano de ação recomendado, em ordem"),
  deliverables: z
    .array(
      z.object({
        toolId: z.string().describe("Id no formato modulo/ferramenta"),
        title: z.string().describe("Nome da entrega"),
        reason: z.string().describe("Por que esta entrega ajuda o objetivo"),
        prompt: z.string().describe("Prompt completo e específico para a ferramenta"),
      }),
    )
    .min(1)
    .max(6),
});

export type OnePlan = z.infer<typeof planSchema>;

const VALID_TOOL_IDS = new Set(
  TOOLS.filter((t) => t.output === "markdown" || t.output === "html").map((t) => `${t.module}/${t.id}`),
);

export async function POST(req: Request) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return jsonError(400, "INVALID_INPUT", parsed.error.issues[0]?.message ?? "Objetivo inválido.");
  }

  const ai = getLanguageModel();
  if (!ai.ok) return jsonError(503, "AI_NOT_CONFIGURED", `A IA ainda não está configurada. ${ai.reason}`);

  const guard = await guardAIRequest("ai");
  if (!guard.ok) return guard.response;

  try {
    const { output } = await generateText({
      model: ai.model,
      instructions: ONE_INSTRUCTIONS,
      output: Output.object({ schema: planSchema }),
      prompt: `Objetivo do usuário:\n"""\n${parsed.data.goal}\n"""`,
      maxOutputTokens: 8000,
      abortSignal: req.signal,
    });
    // Descarta entregas que apontem para ferramentas inexistentes.
    const plan: OnePlan = {
      ...output,
      projectName: output.projectName.slice(0, 120),
      deliverables: output.deliverables.filter((d) => VALID_TOOL_IDS.has(d.toolId)),
    };
    return Response.json(plan);
  } catch (error) {
    return jsonError(502, "AI_ERROR", providerErrorMessage(error));
  }
}
