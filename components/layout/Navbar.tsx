"use client";

/**
 * Demo session (until Supabase auth): localStorage.setItem("ambient_session", JSON.stringify({ plan: "premium", displayName: "Alex" }))
 */

import { Heart, LogOut, Menu, Upload, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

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

  const isHome = pathname === "/";

  const aboutActive = pathname === "/about";
  const browseActive = pathname === "/collections";

  const accountDropdownLoggedIn =
    session != null ? (
      <div className="relative" ref={accountRef}>
        <button
          type="button"
          onClick={() => setAccountOpen((o) => !o)}
          className={
            isHome
              ? "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2D6A4F] text-sm font-medium text-white transition-colors hover:bg-[#235C42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              : "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2D6A4F] text-sm font-medium text-white transition-colors hover:bg-[#235C42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          }
          aria-expanded={accountOpen}
          aria-haspopup="menu"
          aria-label="Account menu"
        >
          {session.displayName.slice(0, 1).toUpperCase()}
        </button>
        {accountOpen ? (
          <div
            role="menu"
            className="absolute right-0 top-full z-[80] mt-2 min-w-[12rem] rounded-2xl border border-[#E8E8E4] bg-white p-2 shadow-none"
          >
            <Link
              role="menuitem"
              href="/favorites"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#6B6B63] transition-colors hover:bg-[#F4F4F1] hover:text-[#1A1A18]"
              onClick={() => setAccountOpen(false)}
            >
              <Heart className="h-4 w-4 shrink-0" aria-hidden />
              Favorites
            </Link>
            <Link
              role="menuitem"
              href="/upload"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#6B6B63] transition-colors hover:bg-[#F4F4F1] hover:text-[#1A1A18]"
              onClick={() => setAccountOpen(false)}
            >
              <Upload className="h-4 w-4 shrink-0" aria-hidden />
              Upload
            </Link>
            <div className="my-2 h-px bg-[#E8E8E4]" />
            <button
              role="menuitem"
              type="button"
              onClick={signOut}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[#6B6B63] transition-colors hover:bg-[#F4F4F1] hover:text-[#1A1A18]"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden />
              Sign out
            </button>
          </div>
        ) : null}
      </div>
    ) : null;

  const loggedOutDesktop = (
    <>
      <Link
        href="/login"
        className={
          isHome
            ? "text-sm text-white/70 transition-colors duration-200 hover:text-white"
            : "text-sm text-[#6B6B63] transition-colors duration-200 hover:text-[#1A1A18]"
        }
      >
        Sign in
      </Link>
      <Link
        href="/pricing"
        className={
          isHome
            ? "rounded-xl bg-white px-5 py-2 text-sm font-medium text-[#2D6A4F] transition-colors hover:bg-white/90"
            : "rounded-xl bg-[#2D6A4F] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#235C42]"
        }
      >
        Get Premium
      </Link>
    </>
  );

  if (isHome) {
    return (
      <header className="fixed left-0 right-0 top-0 z-50 flex h-16 items-center justify-between bg-transparent px-6">
        <Link
          href="/"
          className="font-display text-xl font-normal leading-none tracking-tight"
        >
          <span className="text-white">Ambient</span>
          <span className="text-[#4ade80]">Life</span>
        </Link>
        <div className="flex flex-1 justify-center" aria-hidden />
        <div className="flex items-center gap-3">
          {!session ? loggedOutDesktop : accountDropdownLoggedIn}
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#E8E8E4] bg-white">
      <div className="mx-auto grid h-16 max-w-[1400px] grid-cols-[minmax(0,auto)_1fr_auto] items-center gap-4 px-6">
        <Link
          href="/"
          className="font-display shrink-0 justify-self-start text-xl font-normal leading-none tracking-tight"
          onClick={() => setMenuOpen(false)}
        >
          <span className="text-[#1A1A18]">Ambient</span>
          <span className="text-[#2D6A4F]">Life</span>
        </Link>

        <nav
          className="hidden items-center justify-center gap-8 lg:flex"
          aria-label="Primary"
        >
          <Link
            href="/about"
            className={`text-sm transition-colors duration-200 ${
              aboutActive
                ? "font-medium text-[#2D6A4F]"
                : "text-[#6B6B63] hover:text-[#1A1A18]"
            }`}
          >
            About
          </Link>
          <Link
            href="/collections"
            className={`text-sm transition-colors duration-200 ${
              browseActive
                ? "font-medium text-[#2D6A4F]"
                : "text-[#6B6B63] hover:text-[#1A1A18]"
            }`}
          >
            Browse
          </Link>
        </nav>

        <div className="flex items-center justify-end gap-3 justify-self-end">
          <div className="hidden items-center gap-3 lg:flex">
            {!session ? loggedOutDesktop : accountDropdownLoggedIn}
          </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8E8E4] text-[#6B6B63] transition-colors hover:bg-[#F4F4F1] hover:text-[#1A1A18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        </div>
      </div>

      {menuOpen ? (
        <div
          className="border-b border-[#E8E8E4] bg-white px-6 py-4 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
        >
          <div className="flex flex-col gap-3">
            <Link
              href="/about"
              className="text-sm text-[#1A1A18]"
              onClick={() => setMenuOpen(false)}
            >
              About
            </Link>
            <Link
              href="/collections"
              className="text-sm text-[#1A1A18]"
              onClick={() => setMenuOpen(false)}
            >
              Browse
            </Link>
            {!session ? (
              <>
                <Link
                  href="/login"
                  className="text-sm text-[#6B6B63]"
                  onClick={() => setMenuOpen(false)}
                >
                  Sign in
                </Link>
                <Link
                  href="/pricing"
                  className="rounded-xl bg-[#2D6A4F] px-5 py-2 text-center text-sm font-medium text-white"
                  onClick={() => setMenuOpen(false)}
                >
                  Get Premium
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/favorites"
                  className="text-sm text-[#1A1A18]"
                  onClick={() => setMenuOpen(false)}
                >
                  Favorites
                </Link>
                <Link
                  href="/upload"
                  className="text-sm text-[#1A1A18]"
                  onClick={() => setMenuOpen(false)}
                >
                  Upload
                </Link>
                <button
                  type="button"
                  className="text-left text-sm text-[#6B6B63]"
                  onClick={() => {
                    signOut();
                  }}
                >
                  Sign out
                </button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
