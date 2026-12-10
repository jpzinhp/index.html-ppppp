import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/AuthForms";
import { Divider, GoogleButton } from "@/components/auth/GoogleButton";
import { FormMessage } from "@/components/ui/Field";
import { safeNext } from "@/lib/safe-redirect";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : null);
  const erro = typeof sp.erro === "string" ? sp.erro.slice(0, 200) : undefined;
  return (
    <AuthCard
      title="Bem-vindo de volta"
      subtitle="Entre para continuar seus projetos na ORBIA AI."
      footer={
        <>
          Ainda não tem conta?{" "}
          <Link href="/cadastro" className="font-medium text-violet-soft hover:underline">Crie grátis</Link>
        </>
      }
    >
      {erro && <div className="mb-4"><FormMessage error={erro} /></div>}
      <GoogleButton next={next} />
      <Divider />
      <LoginForm next={next} />
    </AuthCard>
  );
}
