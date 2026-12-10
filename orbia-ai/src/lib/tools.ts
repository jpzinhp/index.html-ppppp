/**
 * Catálogo de ferramentas da ORBIA AI (metadados públicos).
 * Os prompts de sistema ficam no servidor em src/lib/ai/prompts.ts.
 */
import type { ModuleId } from "@/lib/supabase/types";

export type ToolModule = Exclude<ModuleId, "chat" | "one">;
export type OutputKind = "markdown" | "html" | "flashcards" | "image";

export type ToolOption = {
  key: string;
  label: string;
  choices: readonly string[];
  default: string;
};

export type ToolDef = {
  id: string;
  module: ToolModule;
  name: string;
  description: string;
  icon: string;
  inputLabel: string;
  placeholder: string;
  output: OutputKind;
  premium?: boolean;
  options?: readonly ToolOption[];
};

const TONE: ToolOption = {
  key: "tom",
  label: "Tom",
  choices: ["Profissional", "Descontraído", "Inspirador", "Divertido", "Sofisticado", "Direto"],
  default: "Profissional",
};
const LEVEL: ToolOption = {
  key: "nivel",
  label: "Nível",
  choices: ["Ensino fundamental", "Ensino médio", "Graduação", "Pós-graduação", "Iniciante absoluto"],
  default: "Ensino médio",
};
const PLATFORM: ToolOption = {
  key: "plataforma",
  label: "Plataforma",
  choices: ["Instagram", "TikTok", "YouTube", "YouTube Shorts", "LinkedIn", "X / Twitter", "Blog"],
  default: "Instagram",
};

export const TOOLS: readonly ToolDef[] = [
  // ---------------------------------------------------------------- STUDIO
  {
    id: "ideias",
    module: "studio",
    name: "Gerador de ideias",
    description: "Ideias criativas e originais a partir de um tema.",
    icon: "Lightbulb",
    inputLabel: "Sobre o que você quer ideias?",
    placeholder: "Ex.: ações criativas para o lançamento de uma cafeteria de bairro",
    output: "markdown",
    options: [{ key: "quantidade", label: "Quantidade", choices: ["5", "10", "15"], default: "10" }],
  },
  {
    id: "nomes-marca",
    module: "studio",
    name: "Nomes para marcas",
    description: "Sugestões de nomes com conceito e justificativa.",
    icon: "Tag",
    inputLabel: "Descreva o negócio ou produto",
    placeholder: "Ex.: marca de roupas streetwear sustentável para jovens de 18 a 30 anos",
    output: "markdown",
    options: [TONE],
  },
  {
    id: "slogans",
    module: "studio",
    name: "Criador de slogans",
    description: "Frases curtas e memoráveis para a sua marca.",
    icon: "Quote",
    inputLabel: "Marca e proposta de valor",
    placeholder: "Ex.: Verde Vivo — delivery de saladas frescas em até 30 minutos",
    output: "markdown",
    options: [TONE],
  },
  {
    id: "textos",
    module: "studio",
    name: "Gerador de textos",
    description: "Textos claros para sites, e-mails, apresentações e mais.",
    icon: "FileText",
    inputLabel: "O que você precisa escrever?",
    placeholder: "Ex.: texto 'Sobre nós' para uma clínica veterinária familiar",
    output: "markdown",
    options: [
      TONE,
      { key: "tamanho", label: "Tamanho", choices: ["Curto", "Médio", "Longo"], default: "Médio" },
    ],
  },
  {
    id: "descricao-produto",
    module: "studio",
    name: "Descrição de produtos",
    description: "Descrições persuasivas para lojas e catálogos.",
    icon: "ShoppingBag",
    inputLabel: "Produto e características",
    placeholder: "Ex.: tênis de corrida leve, solado com amortecimento, tamanhos 34 a 44",
    output: "markdown",
    options: [
      TONE,
      { key: "canal", label: "Canal", choices: ["Loja virtual", "Marketplace", "Instagram", "Catálogo impresso"], default: "Loja virtual" },
    ],
  },
  {
    id: "gerador-prompts",
    module: "studio",
    name: "Gerador de prompts",
    description: "Prompts detalhados para outras ferramentas de IA.",
    icon: "Wand2",
    inputLabel: "O que você quer que a IA faça?",
    placeholder: "Ex.: criar uma ilustração de mascote para uma escola de idiomas",
    output: "markdown",
    options: [
      { key: "destino", label: "Destino", choices: ["Texto (chat)", "Imagem", "Vídeo", "Código"], default: "Imagem" },
    ],
  },
  {
    id: "conceito-visual",
    module: "studio",
    name: "Conceitos visuais",
    description: "Paleta, tipografia, moodboard textual e direção de arte.",
    icon: "Palette",
    inputLabel: "Descreva a marca ou projeto",
    placeholder: "Ex.: confeitaria artesanal premium com estética minimalista",
    output: "markdown",
  },
  {
    id: "imagem",
    module: "studio",
    name: "Geração de imagens",
    description: "Crie imagens com IA a partir de uma descrição.",
    icon: "Image",
    inputLabel: "Descreva a imagem",
    placeholder: "Ex.: logotipo minimalista de uma folha estilizada em verde, fundo branco",
    output: "image",
    premium: true,
  },

  // --------------------------------------------------------------- BUILDER
  {
    id: "site",
    module: "builder",
    name: "Gerador de sites",
    description: "Site de uma página em HTML + CSS com visualização ao vivo.",
    icon: "Globe",
    inputLabel: "Descreva o site",
    placeholder: "Ex.: site para um estúdio de pilates com aulas, planos, depoimentos e contato",
    output: "html",
    options: [
      { key: "estilo", label: "Estilo", choices: ["Moderno", "Minimalista", "Elegante", "Vibrante", "Corporativo"], default: "Moderno" },
    ],
  },
  {
    id: "landing",
    module: "builder",
    name: "Página de apresentação",
    description: "Landing page focada em conversão, pronta para visualizar.",
    icon: "PanelsTopLeft",
    inputLabel: "Produto, público e objetivo",
    placeholder: "Ex.: curso online de finanças pessoais para iniciantes, objetivo: inscrição",
    output: "html",
    options: [
      { key: "estilo", label: "Estilo", choices: ["Moderno", "Minimalista", "Elegante", "Vibrante", "Corporativo"], default: "Moderno" },
    ],
  },
  {
    id: "prototipo",
    module: "builder",
    name: "Protótipo interativo",
    description: "Protótipo clicável de uma tela de app em HTML/JS.",
    icon: "Smartphone",
    inputLabel: "Descreva a tela e as interações",
    placeholder: "Ex.: tela de lista de tarefas com adicionar, concluir e filtrar",
    output: "html",
  },
  {
    id: "componente-react",
    module: "builder",
    name: "Componentes React",
    description: "Componentes em TypeScript + Tailwind, acessíveis.",
    icon: "Component",
    inputLabel: "Descreva o componente",
    placeholder: "Ex.: card de preço com 3 planos, destaque no plano recomendado",
    output: "markdown",
  },
  {
    id: "explicar-codigo",
    module: "builder",
    name: "Explicação de código",
    description: "Entenda o que um trecho de código faz, linha a linha.",
    icon: "ScanSearch",
    inputLabel: "Cole o código",
    placeholder: "Cole aqui o trecho de código que você quer entender",
    output: "markdown",
  },
  {
    id: "assistente-codigo",
    module: "builder",
    name: "Assistente de programação",
    description: "Resolva bugs, refatore e tire dúvidas técnicas.",
    icon: "Code2",
    inputLabel: "Descreva o problema (e cole o código, se houver)",
    placeholder: "Ex.: meu useEffect está rodando em loop infinito…",
    output: "markdown",
  },
  {
    id: "especificacao",
    module: "builder",
    name: "Organização de projetos",
    description: "Especificação, funcionalidades, arquitetura e plano de desenvolvimento.",
    icon: "ClipboardList",
    inputLabel: "Descreva a ideia do aplicativo",
    placeholder: "Ex.: app para pequenos salões de beleza gerenciarem agendamentos",
    output: "markdown",
  },

  // ----------------------------------------------------------------- STUDY
  {
    id: "explicar",
    module: "study",
    name: "Explicar assunto",
    description: "Explicações claras, adaptadas ao seu nível.",
    icon: "GraduationCap",
    inputLabel: "Qual assunto você quer entender?",
    placeholder: "Ex.: como funciona a fotossíntese",
    output: "markdown",
    options: [LEVEL],
  },
  {
    id: "resumo",
    module: "study",
    name: "Resumos",
    description: "Resumo estruturado de um tema ou de um texto colado.",
    icon: "AlignLeft",
    inputLabel: "Tema ou texto para resumir",
    placeholder: "Cole um texto ou escreva o tema (ex.: Revolução Industrial)",
    output: "markdown",
    options: [LEVEL],
  },
  {
    id: "plano-estudos",
    module: "study",
    name: "Organização de estudos",
    description: "Cronograma de estudos realista e com revisões.",
    icon: "CalendarCheck",
    inputLabel: "Objetivo, prazo e disponibilidade",
    placeholder: "Ex.: ENEM em 6 meses, 2 horas por dia, dificuldade em matemática",
    output: "markdown",
  },
  {
    id: "perguntas-pratica",
    module: "study",
    name: "Perguntas de prática",
    description: "Exercícios com gabarito comentado ao final.",
    icon: "ListChecks",
    inputLabel: "Assunto das perguntas",
    placeholder: "Ex.: equações do 2º grau",
    output: "markdown",
    options: [LEVEL, { key: "quantidade", label: "Quantidade", choices: ["5", "8", "10"], default: "5" }],
  },
  {
    id: "flashcards",
    module: "study",
    name: "Flashcards",
    description: "Cartões de memorização interativos.",
    icon: "Layers",
    inputLabel: "Assunto dos flashcards",
    placeholder: "Ex.: verbos irregulares em inglês",
    output: "flashcards",
    options: [LEVEL, { key: "quantidade", label: "Quantidade", choices: ["8", "12", "16"], default: "8" }],
  },
  {
    id: "revisao",
    module: "study",
    name: "Revisão de conteúdo",
    description: "Revise o que você aprendeu e receba feedback.",
    icon: "RefreshCcw",
    inputLabel: "Escreva com suas palavras o que você entendeu",
    placeholder: "Ex.: a mitose é a divisão celular em que…",
    output: "markdown",
    options: [LEVEL],
  },

  // -------------------------------------------------------------- BUSINESS
  {
    id: "ideias-negocio",
    module: "business",
    name: "Ideias de negócio",
    description: "Oportunidades de negócio com prós, contras e próximos passos.",
    icon: "Rocket",
    inputLabel: "Perfil, interesses e recursos disponíveis",
    placeholder: "Ex.: tenho R$ 5 mil, gosto de culinária, moro em cidade média",
    output: "markdown",
  },
  {
    id: "plano-negocio",
    module: "business",
    name: "Plano de negócio",
    description: "Plano estruturado: mercado, proposta, operação e finanças estimadas.",
    icon: "Briefcase",
    inputLabel: "Descreva o negócio",
    placeholder: "Ex.: loja online de roupas femininas plus size",
    output: "markdown",
  },
  {
    id: "proposta-comercial",
    module: "business",
    name: "Proposta comercial",
    description: "Proposta profissional pronta para adaptar e enviar.",
    icon: "FileSignature",
    inputLabel: "Serviço, cliente e condições",
    placeholder: "Ex.: gestão de redes sociais para restaurante, 3 meses, 12 posts/mês",
    output: "markdown",
    options: [TONE],
  },
  {
    id: "descricao-produto",
    module: "business",
    name: "Descrição de produtos",
    description: "Descrições que vendem, para loja e marketplace.",
    icon: "ShoppingBag",
    inputLabel: "Produto e características",
    placeholder: "Ex.: kit de velas aromáticas artesanais, 3 fragrâncias, cera vegetal",
    output: "markdown",
    options: [
      TONE,
      { key: "canal", label: "Canal", choices: ["Loja virtual", "Marketplace", "Instagram", "Catálogo impresso"], default: "Loja virtual" },
    ],
  },
  {
    id: "organizador-tarefas",
    module: "business",
    name: "Organizador de tarefas",
    description: "Transforme uma lista confusa em tarefas priorizadas.",
    icon: "ListTodo",
    inputLabel: "Liste tudo que precisa fazer",
    placeholder: "Ex.: responder fornecedores, atualizar site, fechar caixa, postar no Instagram…",
    output: "markdown",
  },
  {
    id: "planejador-projeto",
    module: "business",
    name: "Planejador de projetos",
    description: "Etapas, marcos, responsabilidades e riscos.",
    icon: "GanttChart",
    inputLabel: "Descreva o projeto e o prazo",
    placeholder: "Ex.: abrir uma loja física em 4 meses",
    output: "markdown",
  },
  {
    id: "produtividade",
    module: "business",
    name: "Assistente de produtividade",
    description: "Rotina, foco e organização para o seu dia a dia.",
    icon: "Timer",
    inputLabel: "Como está sua rotina hoje e o que quer melhorar?",
    placeholder: "Ex.: trabalho sozinho, perco muito tempo com mensagens…",
    output: "markdown",
  },

  // ----------------------------------------------------------------- MEDIA
  {
    id: "roteiro",
    module: "media",
    name: "Criador de roteiros",
    description: "Roteiros com gancho, desenvolvimento e chamada para ação.",
    icon: "Clapperboard",
    inputLabel: "Tema do vídeo",
    placeholder: "Ex.: 3 erros que iniciantes cometem ao investir",
    output: "markdown",
    options: [PLATFORM, { key: "duracao", label: "Duração", choices: ["30 segundos", "1 minuto", "3 minutos", "10 minutos"], default: "1 minuto" }],
  },
  {
    id: "ideias-video",
    module: "media",
    name: "Ideias de vídeos",
    description: "Pautas de vídeo com formato e gancho sugeridos.",
    icon: "Video",
    inputLabel: "Nicho e público",
    placeholder: "Ex.: perfil de receitas fit para quem tem pouco tempo",
    output: "markdown",
    options: [PLATFORM],
  },
  {
    id: "post",
    module: "media",
    name: "Textos para publicações",
    description: "Legendas e posts com hashtags e CTA.",
    icon: "MessageSquareText",
    inputLabel: "Sobre o que é a publicação?",
    placeholder: "Ex.: lançamento da nova coleção de inverno",
    output: "markdown",
    options: [PLATFORM, TONE],
  },
  {
    id: "titulos",
    module: "media",
    name: "Títulos",
    description: "Títulos chamativos (sem clickbait enganoso).",
    icon: "Heading",
    inputLabel: "Assunto do conteúdo",
    placeholder: "Ex.: vídeo sobre como organizar as finanças em 2027",
    output: "markdown",
    options: [PLATFORM],
  },
  {
    id: "descricoes",
    module: "media",
    name: "Descrições",
    description: "Descrições otimizadas para vídeos e posts.",
    icon: "TextQuote",
    inputLabel: "Resumo do conteúdo",
    placeholder: "Ex.: tutorial de maquiagem para iniciantes em 10 minutos",
    output: "markdown",
    options: [PLATFORM],
  },
  {
    id: "calendario",
    module: "media",
    name: "Calendário de conteúdo",
    description: "Planejamento de publicações por semana.",
    icon: "CalendarDays",
    inputLabel: "Marca, objetivo e frequência",
    placeholder: "Ex.: loja de plantas, aumentar vendas, 4 posts por semana",
    output: "markdown",
    options: [
      PLATFORM,
      { key: "periodo", label: "Período", choices: ["1 semana", "2 semanas", "1 mês"], default: "2 semanas" },
    ],
  },
  {
    id: "storyboard",
    module: "media",
    name: "Storyboard textual",
    description: "Cenas, enquadramentos, falas e transições.",
    icon: "Film",
    inputLabel: "Ideia do vídeo",
    placeholder: "Ex.: comercial de 30s para uma hamburgueria artesanal",
    output: "markdown",
  },
  {
    id: "prompt-video",
    module: "media",
    name: "Prompts para vídeo com IA",
    description: "Prompts detalhados para ferramentas de geração de vídeo.",
    icon: "Sparkles",
    inputLabel: "Descreva a cena desejada",
    placeholder: "Ex.: drone sobrevoando uma praia ao pôr do sol, estilo cinematográfico",
    output: "markdown",
  },
];

export function getTool(module: ToolModule, id: string) {
  return TOOLS.find((t) => t.module === module && t.id === id);
}

export function toolsByModule(module: ToolModule) {
  return TOOLS.filter((t) => t.module === module);
}

export type ModuleDef = {
  id: ToolModule | "one" | "chat";
  name: string;
  short: string;
  description: string;
  href: string;
  icon: string;
};

export const MODULES: readonly ModuleDef[] = [
  { id: "one", name: "ORBIA ONE", short: "ONE", description: "Inteligência central: transforma seu objetivo em um plano e entregas.", href: "/one", icon: "Orbit" },
  { id: "chat", name: "ORBIA Chat", short: "Chat", description: "Converse com a IA, com histórico salvo.", href: "/chat", icon: "MessagesSquare" },
  { id: "studio", name: "ORBIA Studio", short: "Studio", description: "Ideias, nomes, slogans, textos e conceitos visuais.", href: "/studio", icon: "Palette" },
  { id: "builder", name: "ORBIA Builder", short: "Builder", description: "Sites, protótipos, componentes e ajuda com código.", href: "/builder", icon: "Code2" },
  { id: "study", name: "ORBIA Study", short: "Study", description: "Tutor de estudos: explicações, resumos e flashcards.", href: "/study", icon: "GraduationCap" },
  { id: "business", name: "ORBIA Business", short: "Business", description: "Planos, propostas, preços e produtividade.", href: "/business", icon: "Briefcase" },
  { id: "media", name: "ORBIA Media", short: "Media", description: "Roteiros, posts, títulos e calendário de conteúdo.", href: "/media", icon: "Clapperboard" },
];

export const PROJECT_CATEGORIES = [
  { id: "geral", label: "Geral" },
  { id: "negocio", label: "Negócio" },
  { id: "marca", label: "Marca" },
  { id: "conteudo", label: "Conteúdo" },
  { id: "estudo", label: "Estudo" },
  { id: "desenvolvimento", label: "Desenvolvimento" },
  { id: "pessoal", label: "Pessoal" },
] as const;

export const MODULE_LABEL: Record<string, string> = {
  one: "ORBIA ONE",
  chat: "Chat",
  studio: "Studio",
  builder: "Builder",
  study: "Study",
  business: "Business",
  media: "Media",
};
