"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FormMessage, Input, Label } from "@/components/ui/Field";
import { requestPasswordReset, signInWithPassword, signUp, updatePassword } from "@/app/actions/auth";

function PasswordInput({ id, name, autoComplete, placeholder }: { id: string; name: string; autoComplete: string; placeholder?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input id={id} name={name} type={show ? "text" : "password"} autoComplete={autoComplete} required className="pr-11" placeholder={placeholder} maxLength={72} />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-subtle hover:text-fg" aria-label={show ? "Ocultar senha" : "Mostrar senha"}>
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signInWithPassword, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? "/dashboard"} />
      <div>
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" required placeholder="voce@email.com" defaultValue={state?.fields?.email} />
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <Label htmlFor="password" className="mb-0">Senha</Label>
          <Link href="/recuperar-senha" className="text-sm text-violet-soft hover:underline">Esqueceu a senha?</Link>
        </div>
        <PasswordInput id="password" name="password" autoComplete="current-password" />
      </div>
      <FormMessage error={state?.error} message={state?.message} />
      <Button type="submit" className="w-full" size="lg" loading={pending}>
        Entrar
      </Button>
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, undefined);
  if (state?.message) return <FormMessage message={state.message} />;
  return (
    <form action={action} className="space-y-4">
      <div>
        <Label htmlFor="name">Nome</Label>
        <Input id="name" name="name" autoComplete="name" required maxLength={120} placeholder="Seu nome" defaultValue={state?.fields?.name} />
      </div>
      <div>
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" required placeholder="voce@email.com" defaultValue={state?.fields?.email} />
      </div>
      <div>
        <Label htmlFor="password">Senha</Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" placeholder="Mínimo 8 caracteres, com letra e número" />
      </div>
      <label className="flex items-start gap-3 text-sm text-muted">
        <input type="checkbox" name="terms" required defaultChecked={state?.fields?.terms} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-violet)]" />
        <span>
          Li e aceito os <Link href="/termos" className="text-violet-soft hover:underline">Termos de uso</Link> e a{" "}
          <Link href="/privacidade" className="text-violet-soft hover:underline">Política de privacidade</Link>.
        </span>
      </label>
      <FormMessage error={state?.error} />
      <Button type="submit" className="w-full" size="lg" loading={pending}>
        Criar conta gratuita
      </Button>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, undefined);
  return (
    <form action={action} className="space-y-4">
      <div>
        <Label htmlFor="email">E-mail da conta</Label>
        <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" required placeholder="voce@email.com" defaultValue={state?.fields?.email} />
      </div>
      <FormMessage error={state?.error} message={state?.message} />
      <Button type="submit" className="w-full" size="lg" loading={pending}>
        Enviar link de recuperação
      </Button>
    </form>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState(updatePassword, undefined);
  if (state?.message) {
    return (
      <div className="space-y-4">
        <FormMessage message={state.message} />
        <Link href="/dashboard" className="block text-center text-sm text-violet-soft hover:underline">Ir para o dashboard</Link>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <div>
        <Label htmlFor="password">Nova senha</Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" placeholder="Mínimo 8 caracteres, com letra e número" />
      </div>
      <div>
        <Label htmlFor="confirm">Confirmar nova senha</Label>
        <PasswordInput id="confirm" name="confirm" autoComplete="new-password" />
      </div>
      <FormMessage error={state?.error} />
      <Button type="submit" className="w-full" size="lg" loading={pending}>
        Salvar nova senha
      </Button>
    </form>
  );
}
