import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./types";
import { SUPABASE_PUBLIC_KEY, SUPABASE_URL } from "@/lib/env";

export function createClient() {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_PUBLIC_KEY);
}
