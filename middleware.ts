import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAuthSessionMissingError } from "@/lib/auth/auth-errors";
import { debug, logError } from "@/lib/logger";import {
  getSupabaseAnonKey,
  getSupabaseUrl,
  isSupabasePublicConfigured,
} from "@/lib/supabase/env";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  if (isSupabasePublicConfigured()) {
    try {
      const url = getSupabaseUrl()!;
      const anonKey = getSupabaseAnonKey()!;
      const supabase = createServerClient(url, anonKey, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
            response = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, options);
            });
          },
        },
      });

      const path = request.nextUrl.pathname;
      const {
        data: { user },
        error: authErr,
      } = await supabase.auth.getUser();

      if (authErr) {
        if (isAuthSessionMissingError(authErr)) {
          debug("middleware:auth", "no session", { path });
        } else {
          logError("middleware:auth:getUser", authErr, {
            path,
            message: authErr.message,
          });
        }
      }
      if (path.startsWith("/admin") && !user) {
        const redirect = new URL("/login", request.url);
        redirect.searchParams.set("next", path);
        return NextResponse.redirect(redirect);
      }
    } catch (err) {
      if (isAuthSessionMissingError(err)) {
        debug("middleware:supabase", "no session", { path: request.nextUrl.pathname });
      } else {
        logError("middleware:supabase", err, { path: request.nextUrl.pathname });
      }
    }  }

  return response;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
