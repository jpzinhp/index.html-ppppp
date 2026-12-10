/**
 * Sugestões instantâneas (sem IA) enquanto o usuário digita no dashboard.
 * A análise real de intenção é feita pela ORBIA ONE no servidor.
 */
const RULES: { module: string; words: string[] }[] = [
  { module: "business", words: ["negócio", "negocio", "empresa", "loja", "vender", "venda", "cliente", "preço", "preco", "custo", "lucro", "proposta", "empreend", "abrir", "marca de"] },
  { module: "studio", words: ["marca", "nome", "slogan", "logo", "texto", "ideia", "criativ", "identidade", "visual", "imagem", "prompt"] },
  { module: "builder", words: ["site", "app", "aplicativo", "código", "codigo", "programa", "landing", "página", "pagina", "react", "sistema", "protótipo", "prototipo", "bug"] },
  { module: "study", words: ["estudar", "prova", "enem", "vestibular", "aprender", "matéria", "materia", "resumo", "explica", "flashcard", "exercício", "concurso"] },
  { module: "media", words: ["vídeo", "video", "youtube", "tiktok", "instagram", "post", "roteiro", "conteúdo", "conteudo", "reels", "canal", "legenda"] },
];

export function quickIntent(text: string) {
  const t = text.toLowerCase();
  if (t.trim().length < 4) return [];
  return RULES.map((r) => ({ module: r.module, score: r.words.filter((w) => t.includes(w)).length }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.module)
    .slice(0, 3);
}
