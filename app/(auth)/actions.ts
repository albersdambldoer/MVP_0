"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logError } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";

export type AuthActionState = { error?: string; ok?: boolean };

export async function signInWithPassword(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      logError("auth:signIn", error);
      return { error: error.message };
    }
  } catch (e) {
    logError("auth:signIn", e);
    return {
      error:
        e instanceof Error
          ? e.message
          : "Supabase is not configured or sign-in failed.",
    };
  }

  revalidatePath("/");
  redirect("/");
}

export async function signUpWithPassword(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("display_name") ?? "").trim();
  const role = String(formData.get("role") ?? "viewer") as "viewer" | "creator";
  const consent = formData.get("consent") === "on";

  if (!email || !password) {
    return { error: "Email and password are required." };
  }
  if (!displayName) {
    return { error: "Display name is required." };
  }
  if (!consent) {
    return { error: "Please accept the terms to continue." };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName, role },
      },
    });
    if (error) {
      logError("auth:signUp", error, { role });
      return { error: error.message };
    }
  } catch (e) {
    logError("auth:signUp", e);
    return {
      error:
        e instanceof Error
          ? e.message
          : "Supabase is not configured or sign-up failed.",
    };
  }

  revalidatePath("/");
  redirect("/login?registered=1");
}
