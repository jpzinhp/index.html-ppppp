import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { UIMessage } from "ai";
import { ChatView } from "@/components/chat/ChatView";
import { createClient } from "@/lib/supabase/server";
import { uuidSchema } from "@/lib/validation";

export const metadata: Metadata = { title: "Chat" };

export default async function ConversationPage({ params }: PageProps<"/chat/[id]">) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();
  const supabase = await createClient();
  const { data: conversation } = await supabase.from("conversations").select("id").eq("id", id).maybeSingle();
  if (!conversation) notFound();
  const { data: rows } = await supabase
    .from("messages")
    .select("id, role, parts")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });
  const messages: UIMessage[] = (rows ?? []).map((r) => ({ id: r.id, role: r.role, parts: r.parts as UIMessage["parts"] }));
  return <ChatView key={id} id={id} initialMessages={messages} isNew={false} />;
}
