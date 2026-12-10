"use client";

import { memo } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { CopyButton } from "./CopyButton";

/**
 * Renderização segura de Markdown: HTML bruto NÃO é interpretado
 * (react-markdown escapa por padrão; não usamos rehype-raw) e URLs
 * perigosas (javascript:, data:) são removidas pelo urlTransform padrão.
 */
const components: Components = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow">
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className="table-wrap">
      <table>{children}</table>
    </div>
  ),
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    const match = /language-([\w-]+)/.exec(className ?? "");
    const text = String(children ?? "");
    const isBlock = Boolean(match) || text.includes("\n");
    if (!isBlock) return <code>{children}</code>;
    return (
      <div className="group my-3 overflow-hidden rounded-xl border border-line-strong bg-[#070915]">
        <div className="flex items-center justify-between border-b border-line px-3 py-1">
          <span className="font-mono text-[11px] uppercase tracking-wider text-subtle">{match?.[1] ?? "código"}</span>
          <CopyButton text={text.replace(/\n$/, "")} />
        </div>
        <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed">
          <code className="font-mono text-[#dbe2ff]">{text.replace(/\n$/, "")}</code>
        </pre>
      </div>
    );
  },
  img: ({ alt }) => <span className="text-muted">[imagem: {alt}]</span>,
};

export const Markdown = memo(function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-orbia">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
});
