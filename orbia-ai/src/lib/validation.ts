import { z } from "zod";

export const uuidSchema = z.string().uuid();

export const projectInputSchema = z.object({
  name: z.string().trim().min(1, "Dê um nome ao projeto.").max(120),
  description: z.string().trim().max(2000).optional().default(""),
  category: z.enum(["geral", "negocio", "marca", "conteudo", "estudo", "desenvolvimento", "pessoal"]).default("geral"),
  status: z.enum(["ativo", "pausado", "concluido"]).default("ativo"),
});

export const generationInputSchema = z.object({
  module: z.enum(["one", "studio", "builder", "study", "business", "media", "chat"]),
  tool: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(160),
  prompt: z.string().max(8000).optional(),
  content: z.string().min(1).max(200000),
  projectId: z.string().uuid().nullable().optional(),
  newProjectName: z.string().trim().max(120).optional(),
});

export const profileInputSchema = z.object({
  full_name: z.string().trim().max(120),
  education_level: z.enum(["fundamental", "medio", "superior", "pos", "outro"]).nullable(),
  response_style: z.enum(["conciso", "equilibrado", "detalhado"]),
});

export const MAX_PROMPT_CHARS = 8000;
