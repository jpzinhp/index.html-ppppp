import { ConversationList } from "@/components/chat/ConversationList";
import { getRecentConversations } from "@/lib/data";

export default async function ChatLayout({ children }: LayoutProps<"/chat">) {
  const conversations = await getRecentConversations(50);
  return (
    <div className="flex">
      <aside className="sticky top-0 hidden h-dvh w-[260px] shrink-0 border-r border-line bg-bg-2/40 xl:block" aria-label="Conversas">
        <ConversationList conversations={conversations} />
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
