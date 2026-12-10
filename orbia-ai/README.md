# ORBIA AI

**Seu mundo. Uma inteligência.** Plataforma web freemium em pt-BR que reúne chat com IA, uma
inteligência central (ORBIA ONE) e ferramentas para criar, planejar, aprender e desenvolver ideias.

Stack: Next.js 16 (App Router, `proxy.ts`), React 19, TypeScript, Tailwind CSS v4, Supabase
(Auth + Postgres com RLS), Vercel AI SDK v7, Zod e Lucide.

---

## O que existe

| Área | Rota | O que faz |
|---|---|---|
| Landing | `/` | Hero, o que é, ferramentas, diferenciais, como funciona, planos, FAQ, CTA |
| Autenticação | `/login`, `/cadastro`, `/recuperar-senha`, `/redefinir-senha` | Supabase Auth: e-mail e senha, Google OAuth, recuperação de senha, sessão persistente por cookies |
| Dashboard | `/dashboard` | Saudação, campo de comando (sugere ferramentas), ferramentas, conversas e projetos recentes, plano e uso |
| ORBIA Chat | `/chat`, `/chat/[id]` | Streaming, Markdown seguro, copiar, gerar novamente, parar, contexto das mensagens anteriores (lido do banco), renomear e excluir |
| ORBIA ONE | `/one` | Objetivo → plano estruturado → entregas recomendadas. Cada entrega aparece como **Planejado** até você clicar em "Gerar agora". Pode salvar tudo como projeto |
| Studio | `/studio` | Ideias, nomes de marca, slogans, textos, descrição de produto, prompts, conceito visual, imagem (Premium + configuração) |
| Builder | `/builder` | Site, landing page, protótipo HTML com pré-visualização (iframe sandbox), componente React, explicar código, assistente, especificação |
| Study | `/study` | Explicações por nível, resumos, plano de estudos, perguntas, flashcards interativos, revisão |
| Business | `/business` | Ideias, plano de negócio, proposta, descrição, tarefas, projetos, produtividade, **simulador de preço** (estimativa, roda no navegador sem IA) |
| Media | `/media` | Roteiros, ideias de vídeo, posts, títulos, descrições, calendário, storyboard em texto, prompts para IAs de vídeo |
| Biblioteca | `/projetos`, `/projetos/[id]`, `/historico` | Projetos privados (categorias, favoritos, anotações), resultados salvos, histórico de conversas |
| Conta | `/perfil`, `/configuracoes`, `/planos` | Perfil e estilo de resposta da IA, exportar/excluir dados, excluir conta, planos |
| Legal | `/privacidade`, `/termos` | Política de Privacidade (LGPD) e Termos de Uso |

### Planos
- **Free**: limite diário de usos de IA, limite por minuto e até 5 projetos (configuráveis na tabela `plan_limits`).
- **Premium**: aparece como **"Em breve"**. **Não há cobrança implementada**, porque não há provedor de pagamentos configurado.
  Para conceder Premium manualmente (ex.: testes), atualize `subscriptions.plan` pelo SQL Editor (usuários não conseguem alterar a própria assinatura).

---

## Como rodar localmente

```bash
cd orbia-ai
cp .env.example .env.local   # preencha as variáveis (ver abaixo)
npm install
npm run dev                  # http://localhost:3000
```

Sem as variáveis do Supabase, o site público funciona e as telas de login avisam que a autenticação não está
configurada. Sem a chave de IA, o chat e as ferramentas exibem "IA não configurada" (HTTP 503), sem simular respostas.

Scripts: `npm run dev`, `npm run build`, `npm start`, `npm run lint`.

---

## Configuração passo a passo

### 1. Supabase
1. Crie um projeto em <https://supabase.com>.
2. **Banco**: abra *SQL Editor* e execute todo o arquivo
   `supabase/migrations/20261210000000_orbia_init.sql`. Se preferir a CLI: `supabase link` e depois `supabase db push`.
   Isso cria as tabelas `profiles`, `subscriptions`, `usage_limits`, `projects`, `conversations`, `messages`,
   `saved_generations` e `plan_limits`, além de RLS, índices, gatilhos e a função `consume_quota`.
3. **Chaves**: em *Project Settings → API*, copie a URL e a chave **publishable** (ou anon) para
   `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
   Opcional: a **service_role/secret** em `SUPABASE_SERVICE_ROLE_KEY` (só servidor). Ela habilita "Excluir conta".
4. **URLs de autenticação** (*Authentication → URL Configuration*):
   - *Site URL*: `https://seu-dominio.com`
   - *Redirect URLs*: `https://seu-dominio.com/auth/callback` e `http://localhost:3000/auth/callback`
5. **E-mail**: com "Confirm email" ativo, o cadastro envia um link de confirmação que volta para `/auth/callback`.
   Também há a rota `/auth/confirm?token_hash=...&type=...` caso você personalize os templates
   (ex.: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery` no template de recuperação).
   Para produção, configure um SMTP próprio em *Authentication → SMTP*.

### 2. Login com Google
1. No [Google Cloud Console](https://console.cloud.google.com/apis/credentials), crie um *OAuth Client ID* do tipo **Web application**.
2. *Authorized redirect URI*: `https://SEU-PROJETO.supabase.co/auth/v1/callback`.
3. No Supabase, em *Authentication → Providers → Google*, ative e cole o Client ID e o Client Secret.
   O segredo fica **somente no Supabase**, nunca no app.

### 3. IA (Vercel AI SDK)
Todas as chamadas de IA acontecem no servidor (`src/app/api/*`). Escolha um provider:

| `AI_PROVIDER` | Chave | Modelo padrão (`AI_MODEL`) |
|---|---|---|
| `gateway` (padrão) | `AI_GATEWAY_API_KEY` (ou OIDC automático na Vercel) | `anthropic/claude-opus-5.5` |
| `anthropic` | `ANTHROPIC_API_KEY` | `claude-opus-5-5` |
| `openai` | `OPENAI_API_KEY` | obrigatório informar |

`AI_BASE_URL` (opcional) aponta para um proxy compatível.

**Imagens (Studio → Imagem)**: defina `IMAGE_MODEL` (e `IMAGE_PROVIDER=gateway|openai`), por exemplo
`IMAGE_MODEL=openai/gpt-image-2` com o gateway. Sem isso, a tela informa claramente que o recurso está indisponível.
Imagens exigem plano Premium e respeitam `daily_image_generations`.

### 4. Deploy na Vercel
1. Importe o repositório e defina **Root Directory = `orbia-ai`**.
2. Cadastre as variáveis do `.env.example` (as secretas sem o prefixo `NEXT_PUBLIC_`).
3. Ajuste `NEXT_PUBLIC_SITE_URL` para o domínio final e inclua `https://<domínio>/auth/callback` nas Redirect URLs do Supabase.

---

## Segurança
- **Autorização no servidor**: o `proxy.ts` protege as rotas privadas, cada página/ação/rota de API revalida o usuário
  com o Supabase, e o banco aplica **RLS** em todas as tabelas (`user_id = auth.uid()`, incluindo checagem de que
  `project_id`/`conversation_id` pertencem ao mesmo usuário). O id do usuário nunca vem do frontend.
- **Limites no servidor**: `consume_quota()` (security definer, atômica) aplica o limite por minuto (rate limit) e o diário
  antes de cada chamada de IA. O limite de projetos é aplicado por gatilho. O cliente não consegue escrever em
  `usage_limits` nem em `subscriptions`.
- **Validação**: Zod em todas as entradas (tamanho máximo de prompt, ids, opções válidas por ferramenta).
- **Segredos**: chaves de IA e service role só existem no servidor (`server-only`). Senhas ficam com o Supabase Auth (hash bcrypt), nunca no app.
- **Saída da IA**: Markdown sem HTML bruto, e o HTML gerado pelo Builder roda em `iframe sandbox` sem `allow-same-origin`.
- Cabeçalhos: `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`.

## Limitações conhecidas
- **Premium não é vendável**: não há cobrança. A estrutura (`subscriptions`, `plan_limits`) está pronta para um provedor de pagamentos.
- **Imagens** dependem de `IMAGE_MODEL`. **Vídeo** ainda não gera arquivos: o Media produz roteiros, storyboards e prompts para IAs de vídeo.
- **Builder** gera código e protótipos para você revisar. Ele não publica sites nem cria aplicativos completos.
- Valores do Business são **estimativas educacionais**, não consultoria financeira.
