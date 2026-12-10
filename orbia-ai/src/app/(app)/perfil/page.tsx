import type { Metadata } from "next";
import Link from "next/link";
import { User } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, Card, PageHeader } from "@/components/ui/Card";
import { ProfileForm } from "@/components/projects/ProfileForm";
import { getPlanInfo, getProfile, requireUser } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Perfil" };

export default async function ProfilePage() {
  const user = await requireUser();
  const [profile, plan] = await Promise.all([getProfile(), getPlanInfo()]);
  const limit = plan.limits?.daily_ai_requests ?? 0;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <PageHeader title="Perfil" description="Suas informações e preferências." icon={<User className="h-5 w-5" />} />
      <Card className="mb-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <Avatar name={user.name} src={user.avatarUrl} className="h-16 w-16 text-lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold text-white">{profile?.full_name || user.name}</p>
          <p className="truncate text-sm text-muted">{user.email}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge tone="violet">Plano {plan.plan === "premium" ? "Premium" : "Free"}</Badge>
            <Badge>{user.provider === "google" ? "Conta Google" : "E-mail e senha"}</Badge>
            {profile && <Badge>Membro desde {formatDate(profile.created_at).split(",")[0]}</Badge>}
          </div>
        </div>
      </Card>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          ["Uso de IA hoje", `${plan.usedToday} / ${limit}`],
          ["Projetos", `${plan.projectCount} / ${plan.limits?.max_projects ?? "—"}`],
          ["Imagens hoje", `${plan.imagesToday} / ${plan.limits?.daily_image_requests ?? 0}`],
        ].map(([k, v]) => (
          <Card key={k} className="p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-subtle">{k}</p>
            <p className="mt-1 text-xl font-semibold text-white">{v}</p>
          </Card>
        ))}
      </div>

      <Card className="p-5 sm:p-6">
        <h2 className="mb-4 font-medium text-white">Informações pessoais</h2>
        <ProfileForm profile={profile} fallbackName={user.name} />
      </Card>
      <p className="mt-4 text-sm text-muted">
        Segurança, senha e exclusão de dados ficam em <Link href="/configuracoes" className="text-violet-soft hover:underline">Configurações</Link>.
      </p>
    </div>
  );
}
