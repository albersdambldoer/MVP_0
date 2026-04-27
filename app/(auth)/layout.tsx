import type { ReactNode } from "react";
import Link from "next/link";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-bg-base lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-accent lg:block">
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#1A4D35] via-[#2D6A4F] to-[#4A9670]"
          aria-hidden
        />
        <div className="relative flex h-full min-h-[320px] flex-col items-center justify-center px-12 text-center">
          <p className="max-w-md font-display text-2xl font-light italic text-white">
            Slow down. The world is more beautiful than you think.
          </p>
          <Link
            href="/"
            className="mt-auto mb-10 font-display text-lg text-white/90 hover:text-white"
          >
            Ambient Life
          </Link>
        </div>
      </div>
      <div className="flex items-center justify-center overflow-y-auto p-8">
        {children}
      </div>
    </div>
  );
}
