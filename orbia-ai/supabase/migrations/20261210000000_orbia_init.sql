-- =============================================================================
-- ORBIA AI — schema inicial
-- Tabelas: profiles, subscriptions, plan_limits, usage_limits, conversations,
--          messages, projects, saved_generations
-- Toda tabela com dados pessoais tem RLS habilitado. Nenhuma política confia
-- em user_id enviado pelo cliente: tudo é comparado com auth.uid().
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Função utilitária: updated_at automático
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- plan_limits: configuração dos planos (editável apenas pelo admin / SQL)
-- -----------------------------------------------------------------------------
create table public.plan_limits (
  plan text primary key check (plan in ('free', 'premium')),
  daily_ai_requests integer not null check (daily_ai_requests >= 0),
  per_minute_ai_requests integer not null check (per_minute_ai_requests > 0),
  daily_image_requests integer not null check (daily_image_requests >= 0),
  max_projects integer not null check (max_projects >= 0),
  premium_tools boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.plan_limits (plan, daily_ai_requests, per_minute_ai_requests, daily_image_requests, max_projects, premium_tools)
values
  ('free', 30, 6, 0, 5, false),
  ('premium', 500, 30, 50, 200, true);

alter table public.plan_limits enable row level security;
create policy "plan_limits: leitura pública autenticada"
  on public.plan_limits for select
  to authenticated, anon
  using (true);
-- Sem políticas de escrita: apenas service role / SQL editor alteram limites.

-- -----------------------------------------------------------------------------
-- profiles
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) <= 120),
  avatar_url text check (char_length(avatar_url) <= 1000),
  education_level text check (education_level in ('fundamental', 'medio', 'superior', 'pos', 'outro')),
  response_style text not null default 'equilibrado' check (response_style in ('conciso', 'equilibrado', 'detalhado')),
  onboarding_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
create policy "profiles: ler o próprio" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles: atualizar o próprio" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
-- Insert é feito pelo trigger handle_new_user (security definer).

-- -----------------------------------------------------------------------------
-- subscriptions (somente leitura para o usuário; escrita só pelo servidor)
-- -----------------------------------------------------------------------------
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  plan text not null default 'free' references public.plan_limits (plan),
  status text not null default 'active' check (status in ('active', 'trialing', 'past_due', 'canceled')),
  provider text,                 -- ex.: 'stripe' (ainda não configurado)
  provider_customer_id text,
  provider_subscription_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger subscriptions_updated_at before update on public.subscriptions
  for each row execute function public.set_updated_at();

alter table public.subscriptions enable row level security;
create policy "subscriptions: ler a própria" on public.subscriptions
  for select to authenticated using ((select auth.uid()) = user_id);

-- -----------------------------------------------------------------------------
-- usage_limits: consumo por usuário por dia (+ janela por minuto)
-- Escrita somente via função consume_quota (security definer).
-- -----------------------------------------------------------------------------
create table public.usage_limits (
  user_id uuid not null references auth.users (id) on delete cascade,
  period_date date not null default (now() at time zone 'utc')::date,
  ai_requests integer not null default 0,
  image_requests integer not null default 0,
  minute_window_start timestamptz not null default now(),
  minute_count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, period_date)
);

alter table public.usage_limits enable row level security;
create policy "usage_limits: ler o próprio" on public.usage_limits
  for select to authenticated using ((select auth.uid()) = user_id);

-- -----------------------------------------------------------------------------
-- projects
-- -----------------------------------------------------------------------------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  description text check (char_length(description) <= 2000),
  category text not null default 'geral'
    check (category in ('geral', 'negocio', 'marca', 'conteudo', 'estudo', 'desenvolvimento', 'pessoal')),
  status text not null default 'ativo' check (status in ('ativo', 'pausado', 'concluido')),
  notes text check (char_length(notes) <= 50000),
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_user_updated_idx on public.projects (user_id, updated_at desc);
create index projects_user_favorite_idx on public.projects (user_id) where is_favorite;

create trigger projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

alter table public.projects enable row level security;
create policy "projects: ler os próprios" on public.projects
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "projects: criar os próprios" on public.projects
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "projects: atualizar os próprios" on public.projects
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "projects: excluir os próprios" on public.projects
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Limite de projetos por plano aplicado no banco (não apenas na interface)
create or replace function public.enforce_project_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_max integer;
  v_count integer;
begin
  select pl.max_projects into v_max
  from public.subscriptions s
  join public.plan_limits pl on pl.plan = s.plan
  where s.user_id = new.user_id and s.status in ('active', 'trialing');

  if v_max is null then
    select max_projects into v_max from public.plan_limits where plan = 'free';
  end if;

  select count(*) into v_count from public.projects where user_id = new.user_id;

  if v_count >= v_max then
    raise exception 'PROJECT_LIMIT_REACHED' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger projects_limit before insert on public.projects
  for each row execute function public.enforce_project_limit();

-- -----------------------------------------------------------------------------
-- conversations
-- -----------------------------------------------------------------------------
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  title text not null default 'Nova conversa' check (char_length(title) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index conversations_user_updated_idx on public.conversations (user_id, updated_at desc);

create trigger conversations_updated_at before update on public.conversations
  for each row execute function public.set_updated_at();

alter table public.conversations enable row level security;
create policy "conversations: ler as próprias" on public.conversations
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "conversations: criar as próprias" on public.conversations
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and (project_id is null or exists (
      select 1 from public.projects p where p.id = project_id and p.user_id = (select auth.uid())
    ))
  );
create policy "conversations: atualizar as próprias" on public.conversations
  for update to authenticated using ((select auth.uid()) = user_id) with check (
    (select auth.uid()) = user_id
    and (project_id is null or exists (
      select 1 from public.projects p where p.id = project_id and p.user_id = (select auth.uid())
    ))
  );
create policy "conversations: excluir as próprias" on public.conversations
  for delete to authenticated using ((select auth.uid()) = user_id);

-- -----------------------------------------------------------------------------
-- messages (formato UIMessage do AI SDK: id + role + parts)
-- -----------------------------------------------------------------------------
create table public.messages (
  id text primary key check (char_length(id) <= 100),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  parts jsonb not null,
  created_at timestamptz not null default now()
);

create index messages_conversation_created_idx on public.messages (conversation_id, created_at);
create index messages_user_idx on public.messages (user_id);

alter table public.messages enable row level security;
create policy "messages: ler as próprias" on public.messages
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "messages: criar nas próprias conversas" on public.messages
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  );
create policy "messages: excluir as próprias" on public.messages
  for delete to authenticated using ((select auth.uid()) = user_id);

-- -----------------------------------------------------------------------------
-- saved_generations (resultados das ferramentas de IA)
-- -----------------------------------------------------------------------------
create table public.saved_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  tool text not null check (char_length(tool) <= 60),
  module text not null check (module in ('one', 'studio', 'builder', 'study', 'business', 'media', 'chat')),
  title text not null check (char_length(title) between 1 and 160),
  prompt text check (char_length(prompt) <= 8000),
  content text not null check (char_length(content) <= 200000),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index saved_generations_user_created_idx on public.saved_generations (user_id, created_at desc);
create index saved_generations_project_idx on public.saved_generations (project_id);

alter table public.saved_generations enable row level security;
create policy "saved_generations: ler as próprias" on public.saved_generations
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "saved_generations: criar as próprias" on public.saved_generations
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and (project_id is null or exists (
      select 1 from public.projects p where p.id = project_id and p.user_id = (select auth.uid())
    ))
  );
create policy "saved_generations: atualizar as próprias" on public.saved_generations
  for update to authenticated using ((select auth.uid()) = user_id) with check (
    (select auth.uid()) = user_id
    and (project_id is null or exists (
      select 1 from public.projects p where p.id = project_id and p.user_id = (select auth.uid())
    ))
  );
create policy "saved_generations: excluir as próprias" on public.saved_generations
  for delete to authenticated using ((select auth.uid()) = user_id);

-- -----------------------------------------------------------------------------
-- Novo usuário: cria perfil + assinatura free
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 120),
    left(new.raw_user_meta_data ->> 'avatar_url', 1000)
  )
  on conflict (id) do nothing;

  insert into public.subscriptions (user_id, plan, status)
  values (new.id, 'free', 'active')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- consume_quota: aplica limites no servidor de forma atômica.
-- O usuário é sempre auth.uid(); limites vêm de plan_limits (nunca do cliente).
-- Retorna: allowed, reason, plan, daily_limit, used, remaining
-- -----------------------------------------------------------------------------
create or replace function public.consume_quota(p_kind text default 'ai')
returns table (allowed boolean, reason text, plan text, daily_limit integer, used integer, remaining integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_plan text;
  v_limits public.plan_limits%rowtype;
  v_today date := (now() at time zone 'utc')::date;
  v_row public.usage_limits%rowtype;
  v_daily integer;
  v_used integer;
begin
  if v_user is null then
    raise exception 'NOT_AUTHENTICATED' using errcode = '28000';
  end if;
  if p_kind not in ('ai', 'image') then
    raise exception 'INVALID_KIND' using errcode = '22023';
  end if;

  select s.plan into v_plan from public.subscriptions s
  where s.user_id = v_user and s.status in ('active', 'trialing');
  v_plan := coalesce(v_plan, 'free');

  select * into v_limits from public.plan_limits where plan_limits.plan = v_plan;

  insert into public.usage_limits (user_id, period_date)
  values (v_user, v_today)
  on conflict (user_id, period_date) do nothing;

  select * into v_row from public.usage_limits
  where user_id = v_user and period_date = v_today
  for update;

  v_daily := case when p_kind = 'ai' then v_limits.daily_ai_requests else v_limits.daily_image_requests end;
  v_used := case when p_kind = 'ai' then v_row.ai_requests else v_row.image_requests end;

  -- Rate limit por minuto (janela deslizante simples)
  if v_row.minute_window_start < now() - interval '60 seconds' then
    v_row.minute_window_start := now();
    v_row.minute_count := 0;
  end if;

  if v_row.minute_count >= v_limits.per_minute_ai_requests then
    update public.usage_limits set
      minute_window_start = v_row.minute_window_start,
      minute_count = v_row.minute_count,
      updated_at = now()
    where user_id = v_user and period_date = v_today;
    return query select false, 'RATE_LIMITED'::text, v_plan, v_daily, v_used, greatest(v_daily - v_used, 0);
    return;
  end if;

  if v_used >= v_daily then
    return query select false, 'DAILY_LIMIT_REACHED'::text, v_plan, v_daily, v_used, 0;
    return;
  end if;

  update public.usage_limits set
    ai_requests = ai_requests + case when p_kind = 'ai' then 1 else 0 end,
    image_requests = image_requests + case when p_kind = 'image' then 1 else 0 end,
    minute_window_start = v_row.minute_window_start,
    minute_count = v_row.minute_count + 1,
    updated_at = now()
  where user_id = v_user and period_date = v_today;

  return query select true, 'OK'::text, v_plan, v_daily, v_used + 1, greatest(v_daily - v_used - 1, 0);
end;
$$;

-- Funções security definer: só usuários autenticados podem chamar
revoke all on function public.consume_quota(text) from public, anon;
grant execute on function public.consume_quota(text) to authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.enforce_project_limit() from public, anon, authenticated;
