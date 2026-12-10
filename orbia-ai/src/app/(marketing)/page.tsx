import Link from "next/link";
import {
  ArrowRight, Brain, Check, ChevronDown, FolderKanban, Lock, MessagesSquare, Orbit, Smartphone, Sparkles, Target, Zap,
} from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { LogoMark } from "@/components/ui/Logo";
import { Plans } from "@/components/marketing/Plans";
import { MODULES, TOOLS } from "@/lib/tools";

const FAQ = [
  {
    q: "O que é a ORBIA AI?",
    a: "É uma plataforma que reúne várias ferramentas de inteligência artificial em um só lugar: chat, criação de conteúdo, desenvolvimento, estudos, negócios e mídia. A ORBIA ONE conecta tudo: você diz o objetivo e ela monta um plano com as ferramentas certas.",
  },
  {
    q: "É gratuita?",
    a: "Sim. O plano Free dá acesso ao chat, à ORBIA ONE e às ferramentas dos módulos, com um limite diário de uso. O plano Premium, com limites maiores e recursos avançados, está em desenvolvimento.",
  },
  {
    q: "A ORBIA executa as tarefas por mim?",
    a: "A ORBIA gera conteúdos, planos, textos e código para você usar. Ela não publica sites, não envia mensagens nem faz compras em seu nome — e sempre indica quando algo é apenas um planejamento.",
  },
  {
    q: "Meus dados ficam seguros?",
    a: "Suas conversas e projetos ficam vinculados à sua conta e protegidos por regras de segurança no banco de dados (Row Level Security): nenhum outro usuário consegue acessá-los. As chaves das IAs ficam apenas no servidor.",
  },
  {
    q: "Funciona no celular?",
    a: "Sim. A ORBIA foi desenhada primeiro para o celular e funciona no navegador do iPhone, iPad, Android e computador, sem instalar nada.",
  },
  {
    q: "Os valores financeiros gerados são confiáveis?",
    a: "Valores de preços, custos e projeções são estimativas educativas baseadas nas informações que você fornece. Para decisões importantes, consulte um profissional.",
  },
];

export default function LandingPage() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="grid-bg pointer-events-none absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute left-1/2 top-[-260px] -z-10 h-[620px] w-[900px] -translate-x-1/2 rounded-full bg-violet/25 blur-[140px]" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:pb-28">
          <div className="animate-fade-up">
            <Link href="/cadastro" className="inline-flex items-center gap-2 rounded-full border border-violet/30 bg-violet/10 px-3 py-1 text-xs font-medium text-violet-soft">
              <Sparkles className="h-3.5 w-3.5" /> Seu mundo. Uma inteligência.
            </Link>
            <h1 className="mt-6 text-[2.6rem] font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl">
              Uma inteligência.
              <br />
              <span className="text-gradient">Infinitas possibilidades.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Crie, planeje, aprenda e desenvolva suas ideias em um único lugar com a ORBIA AI.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/cadastro" className={buttonClass("primary", "lg")}>
                Começar gratuitamente <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="#plataforma" className={buttonClass("outline", "lg")}>
                Conhecer a plataforma
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              {["Grátis para começar", "Sem cartão de crédito", "Em português"].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-success" /> {t}</li>
              ))}
            </ul>
          </div>

          {/* Visual: órbita de módulos + cartão de comando */}
          <div className="relative mx-auto aspect-square w-full max-w-[460px] animate-fade-in [animation-delay:150ms]" aria-hidden="true">
            <div className="absolute inset-[6%] rounded-full border border-line-strong" />
            <div className="absolute inset-[22%] rounded-full border border-line" />
            <div className="absolute inset-0 animate-orbit [animation-duration:60s]">
              {MODULES.filter((m) => m.id !== "one").map((m, i, arr) => {
                const angle = (i / arr.length) * Math.PI * 2;
                const x = 50 + 44 * Math.cos(angle);
                const y = 50 + 44 * Math.sin(angle);
                return (
                  <div key={m.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
                    <div className="animate-orbit [animation-direction:reverse] [animation-duration:60s]">
                      <div className="glass flex items-center gap-2 rounded-xl border border-line-strong px-3 py-2 text-xs font-medium text-fg shadow-xl">
                        <Icon name={m.icon} className="h-4 w-4 text-violet-soft" /> {m.short}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
              <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-violet/40 to-cyan/20 ring-1 ring-violet/40 shadow-[0_0_80px_-10px_rgb(139_92_246/0.8)]">
                <LogoMark className="h-14 w-14" />
              </div>
              <p className="mt-3 text-sm font-semibold tracking-wide text-white">ORBIA ONE</p>
            </div>
          </div>
        </div>
      </section>

      {/* O QUE É */}
      <section id="plataforma" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.16em] text-violet-soft">O que é a ORBIA AI</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Todas as suas ferramentas de IA girando em torno de um objetivo: o seu.</h2>
              <p className="mt-5 text-lg leading-relaxed text-muted">
                Em vez de pular entre dezenas de aplicativos, você descreve o que quer alcançar. A ORBIA entende a intenção,
                organiza um plano e aciona as ferramentas certas para gerar nomes, textos, planos de negócio, páginas,
                roteiros e materiais de estudo — tudo salvo em projetos.
              </p>
            </div>
            <div className="rounded-3xl border border-line-strong bg-surface/70 p-5 shadow-2xl sm:p-6">
              <div className="flex items-center gap-2 text-xs text-subtle"><Orbit className="h-4 w-4 text-violet-soft" /> ORBIA ONE</div>
              <p className="mt-3 rounded-2xl bg-violet/15 px-4 py-3 text-[15px] text-fg ring-1 ring-violet/25">“Quero abrir uma loja de roupas.”</p>
              <ul className="mt-4 space-y-2">
                {[
                  ["Briefcase", "Plano de negócio", "Business"],
                  ["Tag", "Sugestões de nome", "Studio"],
                  ["Palette", "Conceito visual da marca", "Studio"],
                  ["ShoppingBag", "Descrições do catálogo inicial", "Business"],
                  ["PanelsTopLeft", "Página de apresentação", "Builder"],
                  ["CalendarDays", "Calendário de conteúdo", "Media"],
                ].map(([icon, label, mod]) => (
                  <li key={label} className="flex items-center gap-3 rounded-xl border border-line bg-bg-2/60 px-3 py-2.5 text-sm">
                    <Icon name={icon} className="h-4 w-4 text-violet-soft" />
                    <span className="flex-1 text-fg">{label}</span>
                    <span className="text-xs text-subtle">{mod}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FERRAMENTAS */}
      <section id="ferramentas" className="scroll-mt-20 border-t border-line bg-bg-2/40">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.16em] text-violet-soft">Ferramentas</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{TOOLS.length}+ ferramentas em sete módulos.</h2>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m) => {
              const tools = TOOLS.filter((t) => t.module === m.id).slice(0, 4);
              return (
                <div key={m.id} className="rounded-2xl border border-line bg-surface/70 p-6 transition hover:border-violet/40">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet/25 bg-violet/10 text-violet-soft">
                    <Icon name={m.icon} />
                  </div>
                  <h3 className="mt-4 font-semibold text-white">{m.name}</h3>
                  <p className="mt-1.5 text-sm text-muted">{m.description}</p>
                  {tools.length > 0 && (
                    <ul className="mt-4 space-y-1.5 text-sm text-fg/80">
                      {tools.map((t) => <li key={t.id} className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-violet-soft" /> {t.name}</li>)}
                    </ul>
                  )}
                </div>
              );
            })}
            <div className="flex flex-col justify-center rounded-2xl border border-dashed border-line-strong p-6">
              <FolderKanban className="h-6 w-6 text-violet-soft" />
              <h3 className="mt-4 font-semibold text-white">Projetos</h3>
              <p className="mt-1.5 text-sm text-muted">Salve resultados, organize por categorias, favorite e retome quando quiser.</p>
            </div>
          </div>
        </div>
      </section>

      {/* DIFERENCIAIS */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.16em] text-violet-soft">Diferenciais</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Feita para transformar ideias em resultados concretos.</h2>
          </div>
          <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Brain, title: "Inteligência central", text: "A ORBIA ONE entende seu objetivo e escolhe as ferramentas — você não precisa saber qual usar." },
              { icon: Target, title: "Entregas, não só respostas", text: "Planos, textos, páginas e materiais prontos para usar, organizados em projetos." },
              { icon: Lock, title: "Privacidade de verdade", text: "Cada dado pertence só a você, protegido por regras de acesso no banco de dados." },
              { icon: Smartphone, title: "Pensada para o celular", text: "Experiência fluida no iPhone e Android, com layout que se adapta a qualquer tela." },
              { icon: MessagesSquare, title: "Em português do Brasil", text: "Linguagem natural, exemplos e contexto pensados para quem cria no Brasil." },
              { icon: Zap, title: "Honesta sobre o que faz", text: "Indica o que é estimativa e o que é planejamento. Sem promessas que não cumpre." },
            ].map(({ icon: I, title, text }) => (
              <div key={title} className="bg-bg p-6 sm:p-8">
                <I className="h-5 w-5 text-violet-soft" />
                <h3 className="mt-4 font-semibold text-white">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section id="como-funciona" className="scroll-mt-20 border-t border-line bg-bg-2/40">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.16em] text-violet-soft">Como funciona</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Do objetivo ao projeto em três passos.</h2>
          </div>
          <ol className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              ["Descreva seu objetivo", "Escreva com suas palavras: “quero criar um aplicativo”, “preciso estudar para o ENEM”."],
              ["Receba um plano", "A ORBIA ONE identifica a tarefa, monta um plano de ação e recomenda as entregas."],
              ["Gere e organize", "Gere cada entrega com um toque, ajuste nas ferramentas e salve tudo em um projeto."],
            ].map(([title, text], i) => (
              <li key={title} className="rounded-2xl border border-line bg-surface/70 p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-violet/40 bg-violet/10 text-sm font-semibold text-violet-soft">{i + 1}</span>
                <h3 className="mt-4 font-semibold text-white">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* PLANOS */}
      <section id="planos" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-sm font-medium uppercase tracking-[0.16em] text-violet-soft">Planos</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Comece grátis hoje.</h2>
          </div>
          <Plans />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 border-t border-line bg-bg-2/40">
        <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 sm:py-28">
          <h2 className="text-center text-3xl font-semibold tracking-tight text-white sm:text-4xl">Perguntas frequentes</h2>
          <div className="mt-10 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-line bg-surface/70 px-5 open:border-line-strong">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium text-fg [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown className="h-4 w-4 shrink-0 text-subtle transition group-open:rotate-180" />
                </summary>
                <p className="pb-5 text-[15px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="relative overflow-hidden rounded-3xl border border-violet/30 bg-gradient-to-br from-violet/20 via-navy to-bg px-6 py-14 text-center sm:px-12">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-violet/30 blur-[100px]" />
            <LogoMark className="mx-auto h-12 w-12" />
            <h2 className="mx-auto mt-6 max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">Seu mundo. Uma inteligência.</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">Crie sua conta gratuita e transforme a próxima ideia em um projeto de verdade.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/cadastro" className={buttonClass("primary", "lg")}>Começar gratuitamente <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/login" className={buttonClass("outline", "lg")}>Já tenho conta</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
