import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { ChatView } from "@/components/chat/ChatView";

export const metadata: Metadata = { title: "Chat" };

export default async function NewChatPage({ searchParams }: PageProps<"/chat">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 8000) : undefined;
  const id = randomUUID();
  return <ChatView key={id} id={id} initialMessages={[]} initialPrompt={q} isNew />;
}
