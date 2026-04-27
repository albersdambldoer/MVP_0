import { getServerAuth } from "@/lib/auth/session";
import type { UserRole } from "@/types";

export async function getAdminOrNull(): Promise<{
  userId: string;
  role: UserRole;
} | null> {
  const s = await getServerAuth();
  if (!s?.user) return null;
  const role = s.profile?.role ?? "viewer";
  if (role !== "admin") return null;
  return { userId: s.user.id, role };
}

export async function requireAdminApi() {
  const a = await getAdminOrNull();
  if (!a) {
    return { ok: false as const, res: { error: "Forbidden" }, status: 403 as const };
  }
  return { ok: true as const, ...a };
}
