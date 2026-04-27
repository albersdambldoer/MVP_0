import Link from "next/link";
import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

function NavbarFallback() {
  return (
    <div
      className="sticky top-0 z-[70] h-16 border-b border-border-default bg-bg-base/80 backdrop-blur-md"
      aria-hidden
    />
  );
}

export function BrowseShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Link
        href="#main-content"
        className="fixed left-4 top-4 z-[300] -translate-y-24 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white opacity-0 transition focus:translate-y-0 focus:opacity-100"
      >
        Skip to content
      </Link>
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
