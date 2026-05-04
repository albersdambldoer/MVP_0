import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { debug, warn } from "@/lib/logger";
import {
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
} from "@/lib/supabase/env";

let cached: SupabaseClient | null | undefined;

/**
 * Service-role client (server only). Use for RPC / writes that bypass RLS.
 */
export function getServiceClient(): SupabaseClient | null {
  if (cached !== undefined) return cached;
  const url = getSupabaseUrl();
  const key = getSupabaseServiceRoleKey();
  if (!url || !key) {
    const missing: string[] = [];
    if (!url) missing.push("NEXT_PUBLIC_SUPABASE_URL");
    if (!key) missing.push("SUPABASE_SERVICE_ROLE_KEY");
    warn(
      "supabase:service",
      "Service client unavailable — set URL + SUPABASE_SERVICE_ROLE_KEY. Missing:",
      missing.join(", "),
    );
    cached = null;
    return null;
  }
  debug("supabase:service", "Service-role client initialized");  cached = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return cached;
}
