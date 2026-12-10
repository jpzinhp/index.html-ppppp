"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ArrowUp, RotateCcw, Square, AlertCircle, Orbit } from "lucide-react";
import { Markdown } from "@/components/ui/Markdown";
import { CopyButton } from "@/components/ui/CopyButton";
import { LogoMark } from "@/components/ui/Logo";
import { SaveToProjectButton } from "@/components/projects/SaveToProject";
import { friendlyError } from "@/lib/errors";
import { cn } from "@/lib/cn";

const STARTERS = [
  "Me ajude a montar um plano de estudos para aprender inglês",
  "Explique o que é inteligência artificial de forma simples",
  "Quais são os primeiros passos para abrir um pequeno negócio?",
  "Escreva um e-mail profissional pedindo uma reunião",
];

function messageText(m: UIMessage) {
  return m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
}

export function ChatView({
  id,
  initialMessages,
  initialPrompt,
  isNew,
}: {
  id: string;
  initialMessages: UIMessage[];
  initialPrompt?: string;
  isNew: boolean;
}) {
  const router = useRouter();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const stickToBottom = useRef(true);
  const sentInitial = useRef(false);
  const urlUpdated = useRef(!isNew);

  const { messages, sendMessage, status, error, stop, regenerate, clearError } = useChat({
    id,
    messages: initialMessages,
    transport: new DefaultChatTransport({
      api: "/api/chat",
      prepareSendMessagesRequest({ messages, id }) {
        return { body: { id, message: messages[messages.length - 1] } };
      },
    }),
    onFinish: () => router.refresh(),
  });

  const busy = status === "submitted" || status === "streaming";

  function submit(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    if (error) clearError();
    stickToBottom.current = true;
    sendMessage({ text: clean });
    setInput("");
    if (!urlUpdated.current) {
      urlUpdated.current = true;
      window.history.replaceState(null, "", `/chat/${id}`);
    }
  }

  useEffect(() => {
    if (initialPrompt && !sentInitial.current && initialMessages.length === 0) {
      sentInitial.current = true;
      submit(initialPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-scroll enquanto o usuário estiver no fim da conversa
  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [messages, status]);

  // Textarea adaptável
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`;
  }, [input]);

  const last = messages[messages.length - 1];

  return (
    <div className="flex h-[calc(100dvh-3.5rem-var(--sat))] flex-col lg:h-dvh">
      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="flex-1 overflow-y-auto overscroll-contain"
      >
        <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
          {messages.length === 0 ? (
            <div className="flex min-h-[55vh] flex-col items-center justify-center text-center animate-fade-up">
              <LogoMark className="h-12 w-12" />
              <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white">Como posso ajudar?</h1>
              <p className="mt-1.5 max-w-md text-[15px] text-muted">Converse com a ORBIA AI. Suas conversas ficam salvas no histórico.</p>
              <div className="mt-6 grid w-full max-w-xl gap-2 sm:grid-cols-2">
                {STARTERS.map((s) => (
                  <button key={s} onClick={() => submit(s)} className="rounded-xl border border-line bg-surface/60 px-4 py-3 text-left text-sm text-muted transition hover:border-violet/40 hover:text-fg">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ol className="space-y-6" aria-live="polite" aria-busy={busy}>
              {messages.map((m) => {
                const text = messageText(m);
                const isLastAssistant = m.role === "assistant" && m.id === last?.id;
                return (
                  <li key={m.id} className={cn("flex gap-3", m.role === "user" ? "justify-end" : "justify-start")}>
                    {m.role === "assistant" && (
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface-2">
                        <LogoMark className="h-5 w-5" />
                      </div>
                    )}
                    <div className={cn("min-w-0", m.role === "user" ? "max-w-[85%]" : "flex-1")}>
                      {m.role === "user" ? (
                        <div className="whitespace-pre-wrap break-words rounded-2xl rounded-tr-md bg-violet/20 px-4 py-2.5 text-[15px] leading-relaxed text-fg ring-1 ring-violet/25">
                          {text}
                        </div>
                      ) : (
                        <>
                          <Markdown>{text}</Markdown>
                          {!(isLastAssistant && busy) && text && (
                            <div className="mt-2 flex flex-wrap items-center gap-1">
                              <CopyButton text={text} />
                              {isLastAssistant && (
                                <button onClick={() => regenerate()} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted hover:bg-white/5 hover:text-fg">
                                  <RotateCcw className="h-3.5 w-3.5" /> Gerar novamente
                                </button>
                              )}
                              <SaveToProjectButton module="chat" tool="chat" title={text.split("\n")[0].replace(/^#+\s*/, "").slice(0, 120) || "Resposta do chat"} content={text} />
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
              {status === "submitted" && (
                <li className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface-2">
                    <Orbit className="h-4 w-4 animate-spin text-violet-soft [animation-duration:2.5s]" />
                  </div>
                  <div className="flex items-center gap-1.5 pt-2" aria-label="Gerando resposta">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="h-1.5 w-1.5 rounded-full bg-violet-soft animate-pulse-soft" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                  </div>
                </li>
              )}
            </ol>
          )}

          {error && (
            <div role="alert" className="mt-6 flex flex-col gap-3 rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-red-100 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" /> {friendlyError(error)}
              </span>
              {messages.length > 0 && (
                <button onClick={() => regenerate()} className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-danger/30 px-3 py-1.5 text-xs font-medium hover:bg-danger/10">
                  <RotateCcw className="h-3.5 w-3.5" /> Tentar novamente
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-line bg-bg/80 backdrop-blur pb-safe">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
          className="mx-auto w-full max-w-3xl px-3 pt-3 sm:px-6"
        >
          <div className="flex items-end gap-2 rounded-2xl border border-line-strong bg-surface/90 p-2 transition focus-within:border-violet/50">
            <label htmlFor="chat-input" className="sr-only">Mensagem</label>
            <textarea
              id="chat-input"
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submit(input);
                }
              }}
              rows={1}
              maxLength={8000}
              placeholder="Escreva sua mensagem…"
              enterKeyHint="send"
              className="max-h-[200px] min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-[16px] leading-relaxed text-fg placeholder:text-subtle focus:outline-none"
            />
            {busy ? (
              <button type="button" onClick={() => stop()} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-fg hover:bg-white/15" aria-label="Parar geração">
                <Square className="h-4 w-4 fill-current" />
              </button>
            ) : (
              <button type="submit" disabled={!input.trim()} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-violet to-violet-strong text-white transition hover:brightness-110 disabled:opacity-40" aria-label="Enviar mensagem">
                <ArrowUp className="h-5 w-5" />
              </button>
            )}
          </div>
          <p className="py-2 text-center text-[11px] text-subtle">A ORBIA AI pode cometer erros. Verifique informações importantes.</p>
        </form>
      </div>
    </div>
  );
}
