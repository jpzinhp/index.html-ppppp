import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { ForgotForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Recuperar senha" };

export default function ForgotPage() {
  return (
    <AuthCard
      title="Recuperar senha"
      subtitle="Informe seu e-mail e enviaremos um link seguro para criar uma nova senha."
      footer={<Link href="/login" className="font-medium text-violet-soft hover:underline">Voltar para o login</Link>}
    >
      <ForgotForm />
    </AuthCard>
  );
}
