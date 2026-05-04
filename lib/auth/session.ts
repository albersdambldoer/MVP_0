import type { User } from "@supabase/supabase-js";
import { isAuthSessionMissingError } from "@/lib/auth/auth-errors";
import { debug, logError } from "@/lib/logger";
import { isSupabasePublicConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types";

export interface AuthSession {
  user: User;
  profile: Profile | null;
}

export async function getServerAuth(): Promise<AuthSession | null> {
  if (!isSupabasePublicConfigured()) {
    return null;
  }
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) {
      if (error) {
        if (isAuthSessionMissingError(error)) {
          debug("auth:getUser", "no session (anonymous)");
        } else {
          logError("auth:getUser", error, { code: error.code, message: error.message });
        }
      }
      return null;
    }
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      logError("auth:profiles", profileError, {
        code: profileError.code,
        message: profileError.message,
        userId: user.id,
      });
    }

    return {
      user,
      profile: profile as Profile | null,
    };
  } catch (err) {
    if (isAuthSessionMissingError(err)) {
      debug("auth:getServerAuth", "no session (anonymous)");
    } else {
      logError("auth:getServerAuth", err);
    }
    return null;
  }
}

export async function requireAuth(): Promise<AuthSession> {
  const s = await getServerAuth();
  if (!s) throw new Error("Unauthorized");
  return s;
}
