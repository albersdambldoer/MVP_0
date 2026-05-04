import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { assertSupabasePublicEnv } from "@/lib/supabase/env";

/** Server Supabase client (anon key + cookies, respects RLS). */
export async function createClient() {
  const cookieStore = await cookies();
  const { url, anonKey } = assertSupabasePublicEnv();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          /* Server Component — cookie writes happen in Route Handlers / Server Actions */
        }
      },
    },
  });
}
