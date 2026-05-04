/**
 * Supabase returns this when there is no refresh token / session cookie.
 * It is normal for anonymous visitors — not an application error.
 */
export function isAuthSessionMissingError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const o = err as { name?: string; message?: string };
  if (o.name === "AuthSessionMissingError") return true;
  if (
    typeof o.message === "string" &&
    o.message.toLowerCase().includes("auth session missing")
  ) {
    return true;
  }
  return false;
}
