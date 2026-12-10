import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { ResetForm } from "@/components/auth/AuthForms";
import { getSessionUser } from "@/lib/data";

export const metadata: Metadata = { title: "Nova senha" };

export default async function ResetPage() {
  const user = await getSessionUser();
  if (!user) {
    return (
      <AuthCard title="Link expirado" subtitle="Este link de recuperação é inválido ou já foi usado.">
        <Link href="/recuperar-senha" className="text-violet-soft hover:underline">Solicitar um novo link</Link>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Crie uma nova senha" subtitle={`Conta: ${user.email ?? ""}`}>
      <ResetForm />
    </AuthCard>
  );
}
