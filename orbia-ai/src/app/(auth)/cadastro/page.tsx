import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { SignUpForm } from "@/components/auth/AuthForms";
import { Divider, GoogleButton } from "@/components/auth/GoogleButton";

export const metadata: Metadata = { title: "Criar conta" };

export default function SignUpPage() {
  return (
    <AuthCard
      title="Crie sua conta"
      subtitle="Comece gratuitamente. Sem cartão de crédito."
      footer={
        <>
          Já tem conta? <Link href="/login" className="font-medium text-violet-soft hover:underline">Entrar</Link>
        </>
      }
    >
      <GoogleButton />
      <Divider />
      <SignUpForm />
    </AuthCard>
  );
}
