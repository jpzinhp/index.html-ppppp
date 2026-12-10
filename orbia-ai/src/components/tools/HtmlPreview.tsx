"use client";

import { useState } from "react";
import { Code2, Download, Eye, Monitor, Smartphone } from "lucide-react";
import { Markdown } from "@/components/ui/Markdown";
import { CopyButton } from "@/components/ui/CopyButton";
import { cn } from "@/lib/cn";

/** Extrai o primeiro bloco ```html``` (completo ou ainda em streaming). */
export function extractHtml(text: string) {
  const match = /```html\s*\n([\s\S]*?)(```|$)/i.exec(text);
  if (!match) return { html: null as string | null, complete: false, rest: text };
  const complete = match[2] === "```";
  const rest = complete ? text.slice((match.index ?? 0) + match[0].length).trim() : "";
  return { html: match[1], complete, rest };
}

export function HtmlPreview({ text, streaming }: { text: string; streaming: boolean }) {
  const { html, complete, rest } = extractHtml(text);
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");

  if (!html) return <Markdown>{text}</Markdown>;

  function download() {
    const blob = new Blob([html!], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orbia-pagina.html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-line-strong bg-bg-2 p-1" role="tablist">
          {(["preview", "code"] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn("inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm", tab === t ? "bg-violet/20 text-white" : "text-muted hover:text-fg")}
            >
              {t === "preview" ? <Eye className="h-4 w-4" /> : <Code2 className="h-4 w-4" />}
              {t === "preview" ? "Visualizar" : "Código"}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          {tab === "preview" && (
            <>
              <button onClick={() => setDevice("desktop")} className={cn("rounded-lg p-2", device === "desktop" ? "text-white" : "text-subtle hover:text-fg")} aria-label="Visualizar como computador"><Monitor className="h-4 w-4" /></button>
              <button onClick={() => setDevice("mobile")} className={cn("rounded-lg p-2", device === "mobile" ? "text-white" : "text-subtle hover:text-fg")} aria-label="Visualizar como celular"><Smartphone className="h-4 w-4" /></button>
            </>
          )}
          <CopyButton text={html} label="Copiar código" />
          <button onClick={download} disabled={!complete} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted hover:bg-white/5 hover:text-fg disabled:opacity-40">
            <Download className="h-3.5 w-3.5" /> Baixar .html
          </button>
        </div>
      </div>

      {tab === "preview" ? (
        <div className="flex justify-center rounded-xl border border-line-strong bg-[#0a0d1c] p-2 sm:p-3">
          {complete || !streaming ? (
            <iframe
              title="Pré-visualização da página gerada"
              srcDoc={html}
              // Sem allow-same-origin: o código gerado não acessa cookies nem a sessão da ORBIA.
              sandbox="allow-scripts allow-forms"
              referrerPolicy="no-referrer"
              className={cn("h-[560px] rounded-lg bg-white transition-all", device === "mobile" ? "w-[390px] max-w-full" : "w-full")}
            />
          ) : (
            <div className="flex h-[300px] w-full flex-col items-center justify-center gap-2 text-sm text-muted">
              <span className="h-2 w-2 rounded-full bg-violet-soft animate-pulse-soft" />
              Gerando código… a visualização aparece ao final.
              <span className="text-xs text-subtle">{html.length.toLocaleString("pt-BR")} caracteres</span>
            </div>
          )}
        </div>
      ) : (
        <pre className="max-h-[560px] overflow-auto rounded-xl border border-line-strong bg-[#070915] p-4 text-[12.5px] leading-relaxed">
          <code className="font-mono text-[#dbe2ff]">{html}</code>
        </pre>
      )}
      {rest && <Markdown>{rest}</Markdown>}
      <p className="text-xs text-subtle">
        Este código é um ponto de partida gerado por IA. A ORBIA não publica o site automaticamente — revise, ajuste e hospede onde preferir.
      </p>
    </div>
  );
}
