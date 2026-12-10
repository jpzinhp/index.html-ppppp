import type { Metadata } from "next";
import Link from "next/link";
import { Download, Settings } from "lucide-react";
import { Card, PageHeader } from "@/components/ui/Card";
import { ResetForm } from "@/components/auth/AuthForms";
import { DangerZone } from "@/components/projects/DangerZone";
import { requireUser } from "@/lib/data";
import { signOut } from "@/app/actions/auth";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Configurações" };

export default async function SettingsPage() {
  const user = await requireUser();
  const canDeleteAccount = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <PageHeader title="Configurações" description="Conta, segurança e privacidade." icon={<Settings className="h-5 w-5" />} />

      <div className="space-y-6">
        <Card className="p-5 sm:p-6">
          <h2 className="font-medium text-white">Senha</h2>
          {user.provider === "google" ? (
            <p className="mt-2 text-sm text-muted">Você entra com o Google, então sua senha é gerenciada pela sua conta Google. Se quiser também entrar com e-mail e senha, defina uma senha abaixo.</p>
          ) : (
            <p className="mt-2 text-sm text-muted">Altere a senha usada para entrar com {user.email}.</p>
          )}
          <div className="mt-4 max-w-md">
            <ResetForm />
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="font-medium text-white">Plano</h2>
          <p className="mt-2 text-sm text-muted">Veja limites e recursos de cada plano.</p>
          <Link href="/planos" className={buttonClass("secondary", "md", "mt-4")}>Ver planos</Link>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="font-medium text-white">Sessão</h2>
          <p className="mt-2 text-sm text-muted">Encerrar a sessão neste dispositivo.</p>
          <form action={signOut} className="mt-4">
            <button className={buttonClass("outline")}>Sair da conta</button>
          </form>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="font-medium text-white">Privacidade e dados</h2>
          <p className="mb-4 mt-2 text-sm text-muted">
            Seus dados são privados e protegidos por regras de acesso no banco. Leia a <Link href="/privacidade" className="text-violet-soft hover:underline">Política de privacidade</Link>.
          </p>
          <div className="mb-5">
            <a href="/api/export" download className={buttonClass("secondary", "md")}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Exportar meus dados (JSON)
            </a>
            <p className="mt-2 text-xs text-subtle">Inclui perfil, projetos, conversas, mensagens e resultados salvos.</p>
          </div>
          <DangerZone canDeleteAccount={canDeleteAccount} />
        </Card>
      </div>
    </div>
  );
}
