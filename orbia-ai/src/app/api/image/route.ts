import { generateImage } from "ai";
import { z } from "zod";
import { getImageModel } from "@/lib/ai/provider";
import { guardAIRequest, jsonError, providerErrorMessage } from "@/lib/ai/guard";

export const maxDuration = 60;

const bodySchema = z.object({ prompt: z.string().trim().min(3).max(2000) });

export async function GET() {
  const config = getImageModel();
  return Response.json({ available: config.ok, message: config.ok ? null : config.reason });
}

export async function POST(req: Request) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "INVALID_INPUT", "Descreva a imagem (3 a 2000 caracteres).");

  const config = getImageModel();
  if (!config.ok) return jsonError(503, "IMAGE_NOT_CONFIGURED", config.reason);

  const guard = await guardAIRequest("image");
  if (!guard.ok) return guard.response;
  if (guard.plan !== "premium") {
    return jsonError(403, "PREMIUM_ONLY", "A geração de imagens faz parte do plano Premium (em breve).");
  }

  try {
    const { image } = await generateImage({
      model: config.model,
      prompt: parsed.data.prompt,
      abortSignal: req.signal,
    });
    return Response.json({ dataUrl: `data:${image.mediaType};base64,${image.base64}` });
  } catch (error) {
    return jsonError(502, "AI_ERROR", providerErrorMessage(error));
  }
}
