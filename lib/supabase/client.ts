import { createBrowserClient } from "@supabase/ssr";
import { assertSupabasePublicEnv } from "@/lib/supabase/env";

/** Browser Supabase client (anon key, respects RLS). */
export function createClient() {
  const { url, anonKey } = assertSupabasePublicEnv();
  return createBrowserClient(url, anonKey);
}