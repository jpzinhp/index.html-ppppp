import { AppShell } from "@/components/layout/AppShell";
import { getPlanInfo, getRecentConversations, requireUser } from "@/lib/data";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  const [plan, conversations] = await Promise.all([getPlanInfo(), getRecentConversations(10)]);
  return (
    <AppShell
      user={{ name: user.name, email: user.email, avatarUrl: user.avatarUrl }}
      plan={plan.plan}
      usage={{ used: plan.usedToday, limit: plan.limits?.daily_ai_requests ?? null }}
      conversations={conversations}
    >
      {children}
    </AppShell>
  );
}
