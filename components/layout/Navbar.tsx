"use client";

/**
 * Demo session (until Supabase auth): in the browser console run
 * localStorage.setItem("ambient_session", JSON.stringify({ plan: "premium", displayName: "Alex" }));
 * then reload to see the logged-in navbar + avatar menu.
 */

import {
  Heart,
  LogOut,
  Menu,
  Settings,
  Upload,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/Button";
import { NAV_CATEGORIES } from "@/lib/nav-categories";

const SESSION_KEY = "ambient_session";

type Session = { plan: "free" | "premium"; displayName: string };

function readSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Session;
    if (
      p &&
      (p.plan === "free" || p.plan === "premium") &&
      typeof p.displayName === "string"
    ) {
      return p;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const category = searchParams.get("category");

  const [session, setSession] = useState<Session | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSession(readSession());
  }, []);

  useEffect(() => {
    if (!accountOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (!accountRef.current?.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [accountOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const signOut = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setAccountOpen(false);
    setMenuOpen(false);
  }, []);

  const isCategoryActive = (slug: string) =>
    pathname === "/watch" && category === slug;

  return (
    <header className="sticky top-0 z-[70] h-16 border-b border-border-default bg-bg-base/80 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-4 px-6">
        <div className="flex min-w-0 flex-1 items-center gap-6">
          <Link
            href="/"
            className="font-display shrink-0 text-xl font-normal leading-none tracking-tight"
            onClick={() => setMenuOpen(false)}
          >
            <span className="text-text-pri">Ambient</span>
            <span className="text-accent">Life</span>
          </Link>

          <nav
            className="hidden items-center gap-8 lg:flex"
            aria-label="Categories"
          >
            {NAV_CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                href={`/watch?category=${c.slug}`}
                className={`text-sm transition-colors duration-200 ${
                  isCategoryActive(c.slug)
                    ? "font-medium text-accent"
                    : "text-text-sec hover:text-text-pri"
                }`}
              >
                {c.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {!session ? (
            <>
              <Link
                href="/login"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Sign in
              </Link>
              <Link
                href="/pricing"
                className={buttonVariants({ variant: "primary", size: "sm" })}
              >
                Get Premium
              </Link>
            </>
          ) : (
            <>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wide ${
                  session.plan === "premium"
                    ? "bg-accent text-white"
                    : "bg-accent-light text-accent-text"
                }`}
              >
                {session.plan === "premium" ? "PRO" : "FREE"}
              </span>
              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((o) => !o)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-border-default bg-bg-subtle text-sm font-medium text-text-pri transition-colors hover:bg-bg-overlay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  aria-label="Account menu"
                >
                  {session.displayName.slice(0, 1).toUpperCase()}
                </button>
                {accountOpen ? (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-[80] mt-2 min-w-[12rem] rounded-2xl border border-border-default bg-bg-surface p-2 shadow-none"
                  >
                    <Link
                      role="menuitem"
                      href="/profile"
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-text-sec transition-colors hover:bg-bg-subtle hover:text-text-pri"
                      onClick={() => setAccountOpen(false)}
                    >
                      <User className="h-4 w-4 shrink-0" aria-hidden />
                      Profile
                    </Link>
                    <Link
                      role="menuitem"
                      href="/upload"
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-text-sec transition-colors hover:bg-bg-subtle hover:text-text-pri"
                      onClick={() => setAccountOpen(false)}
                    >
                      <Upload className="h-4 w-4 shrink-0" aria-hidden />
                      My Uploads
                    </Link>
                    <Link
                      role="menuitem"
                      href="/favorites"
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-text-sec transition-colors hover:bg-bg-subtle hover:text-text-pri"
                      onClick={() => setAccountOpen(false)}
                    >
                      <Heart className="h-4 w-4 shrink-0" aria-hidden />
                      Favorites
                    </Link>
                    <Link
                      role="menuitem"
                      href="/pricing"
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-text-sec transition-colors hover:bg-bg-subtle hover:text-text-pri"
                      onClick={() => setAccountOpen(false)}
                    >
                      <Settings className="h-4 w-4 shrink-0" aria-hidden />
                      Settings
                    </Link>
                    <div className="my-2 h-px bg-border-default" />
                    <button
                      role="menuitem"
                      type="button"
                      onClick={signOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-text-sec transition-colors hover:bg-bg-subtle hover:text-text-pri"
                    >
                      <LogOut className="h-4 w-4 shrink-0" aria-hidden />
                      Sign out
                    </button>
                  </div>
                ) : null}
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-default text-text-sec transition-colors hover:bg-bg-subtle hover:text-text-pri focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen ? (
        <div
          className="fixed inset-x-0 bottom-0 top-16 z-[60] flex flex-col overflow-y-auto border-t border-border-default bg-bg-base lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
        >
          <div className="flex flex-1 flex-col gap-1 px-6 py-6">
            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.08em] text-text-ter">
              Browse
            </p>
            {NAV_CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                href={`/watch?category=${c.slug}`}
                className={`rounded-xl px-4 py-3 text-base ${
                  isCategoryActive(c.slug)
                    ? "font-medium text-accent"
                    : "text-text-pri"
                }`}
                onClick={() => setMenuOpen(false)}
              >
                {c.label}
              </Link>
            ))}
            <div className="my-4 h-px bg-border-default" />
            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.08em] text-text-ter">
              Menu
            </p>
            <Link
              href="/watch"
              className="rounded-xl px-4 py-3 text-base text-text-pri"
              onClick={() => setMenuOpen(false)}
            >
              Watch
            </Link>
            <Link
              href="/favorites"
              className="rounded-xl px-4 py-3 text-base text-text-pri"
              onClick={() => setMenuOpen(false)}
            >
              Favorites
            </Link>
            <Link
              href="/upload"
              className="rounded-xl px-4 py-3 text-base text-text-pri"
              onClick={() => setMenuOpen(false)}
            >
              Upload
            </Link>
            <Link
              href="/pricing"
              className="rounded-xl px-4 py-3 text-base text-text-pri"
              onClick={() => setMenuOpen(false)}
            >
              Pricing
            </Link>
            <div className="mt-8 flex flex-col gap-3">
              {!session ? (
                <>
                  <Link
                    href="/login"
                    className={buttonVariants({ variant: "ghost", size: "md" })}
                    onClick={() => setMenuOpen(false)}
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/pricing"
                    className={buttonVariants({
                      variant: "primary",
                      size: "md",
                    })}
                    onClick={() => setMenuOpen(false)}
                  >
                    Get Premium
                  </Link>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 px-1">
                    <span className="rounded-full bg-bg-subtle px-3 py-1 text-xs font-medium uppercase tracking-wide text-text-sec">
                      {session.plan === "premium" ? "PRO" : "FREE"}
                    </span>
                    <span className="text-sm text-text-sec">
                      {session.displayName}
                    </span>
                  </div>
                  <Link
                    href="/profile"
                    className={buttonVariants({ variant: "ghost", size: "md" })}
                    onClick={() => setMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <Link
                    href="/upload"
                    className={buttonVariants({ variant: "ghost", size: "md" })}
                    onClick={() => setMenuOpen(false)}
                  >
                    My Uploads
                  </Link>
                  <Link
                    href="/favorites"
                    className={buttonVariants({ variant: "ghost", size: "md" })}
                    onClick={() => setMenuOpen(false)}
                  >
                    Favorites
                  </Link>
                  <Button variant="ghost" type="button" onClick={() => signOut()}>
                    Sign out
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
