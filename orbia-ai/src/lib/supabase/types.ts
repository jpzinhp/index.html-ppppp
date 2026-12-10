/**
 * Tipos do banco (espelham supabase/migrations). Podem ser regenerados com:
 *   npx supabase gen types typescript --project-id <id> > src/lib/supabase/types.ts
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type PlanId = "free" | "premium";
export type ProjectCategory =
  | "geral"
  | "negocio"
  | "marca"
  | "conteudo"
  | "estudo"
  | "desenvolvimento"
  | "pessoal";
export type ProjectStatus = "ativo" | "pausado" | "concluido";
export type ModuleId = "one" | "studio" | "builder" | "study" | "business" | "media" | "chat";

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type ProfileRow = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  education_level: "fundamental" | "medio" | "superior" | "pos" | "outro" | null;
  response_style: "conciso" | "equilibrado" | "detalhado";
  onboarding_done: boolean;
  created_at: string;
  updated_at: string;
};

export type SubscriptionRow = {
  id: string;
  user_id: string;
  plan: PlanId;
  status: "active" | "trialing" | "past_due" | "canceled";
  provider: string | null;
  provider_customer_id: string | null;
  provider_subscription_id: string | null;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
};

export type PlanLimitsRow = {
  plan: PlanId;
  daily_ai_requests: number;
  per_minute_ai_requests: number;
  daily_image_requests: number;
  max_projects: number;
  premium_tools: boolean;
  updated_at: string;
};

export type UsageLimitsRow = {
  user_id: string;
  period_date: string;
  ai_requests: number;
  image_requests: number;
  minute_window_start: string;
  minute_count: number;
  updated_at: string;
};

export type ProjectRow = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  category: ProjectCategory;
  status: ProjectStatus;
  notes: string | null;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
};

export type ConversationRow = {
  id: string;
  user_id: string;
  project_id: string | null;
  title: string;
  created_at: string;
  updated_at: string;
};

export type MessageRow = {
  id: string;
  conversation_id: string;
  user_id: string;
  role: "user" | "assistant";
  parts: Json;
  created_at: string;
};

export type SavedGenerationRow = {
  id: string;
  user_id: string;
  project_id: string | null;
  tool: string;
  module: ModuleId;
  title: string;
  prompt: string | null;
  content: string;
  metadata: Json;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<
        ProfileRow,
        Partial<Omit<ProfileRow, "id">> & { id: string },
        Partial<Omit<ProfileRow, "id" | "created_at">>
      >;
      subscriptions: Table<SubscriptionRow, Partial<SubscriptionRow> & { user_id: string }>;
      plan_limits: Table<PlanLimitsRow, PlanLimitsRow>;
      usage_limits: Table<UsageLimitsRow, Partial<UsageLimitsRow> & { user_id: string }>;
      projects: Table<
        ProjectRow,
        Partial<Omit<ProjectRow, "id" | "user_id" | "created_at" | "updated_at">> & { name: string }
      >;
      conversations: Table<
        ConversationRow,
        Partial<Omit<ConversationRow, "user_id" | "created_at" | "updated_at">>
      >;
      messages: Table<
        MessageRow,
        Pick<MessageRow, "id" | "conversation_id" | "role" | "parts"> & { created_at?: string }
      >;
      saved_generations: Table<
        SavedGenerationRow,
        Pick<SavedGenerationRow, "tool" | "module" | "title" | "content"> &
          Partial<Pick<SavedGenerationRow, "project_id" | "prompt" | "metadata">>
      >;
    };
    Views: Record<string, never>;
    Functions: {
      consume_quota: {
        Args: { p_kind?: "ai" | "image" };
        Returns: {
          allowed: boolean;
          reason: "OK" | "RATE_LIMITED" | "DAILY_LIMIT_REACHED";
          plan: PlanId;
          daily_limit: number;
          used: number;
          remaining: number;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
