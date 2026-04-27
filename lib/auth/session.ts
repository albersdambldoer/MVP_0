import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types";

export interface AuthSession {
  user: User;
  profile: Profile | null;
}

export async function getServerAuth(): Promise<AuthSession | null> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null;
  }
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    return {
      user,
      profile: profile as Profile | null,
    };
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<AuthSession> {
  const s = await getServerAuth();
  if (!s) throw new Error("Unauthorized");
  return s;
}
