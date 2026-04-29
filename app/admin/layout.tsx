import Link from "next/link";
import type { ReactNode } from "react";
import {
  BarChart2,
  Film,
  LayoutGrid,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";

const nav = [
  { href: "/admin/moderation", label: "Moderation", icon: ShieldCheck, badge: 3 },
  { href: "/admin/collections", label: "Collections", icon: LayoutGrid },
  { href: "/admin/videos", label: "All Videos", icon: Film },
  { href: "#", label: "Analytics", icon: BarChart2 },
  { href: "#", label: "Users", icon: Users },
  { href: "#", label: "Feedback", icon: MessageSquare },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-bg-base">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-border-default bg-bg-surface md:flex md:flex-col">
        <div className="border-b border-border-default px-5 py-6">
          <Link href="/" className="font-display text-lg text-text-pri">
            Ambient<span className="text-accent">Life</span>
          </Link>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Admin">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-text-sec transition-colors hover:bg-bg-subtle hover:text-text-pri"
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                <span className="flex-1">{item.label}</span>
                {item.badge ? (
                  <span className="rounded-full bg-accent-light px-2 py-0.5 text-xs font-medium text-accent-text">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto border-t border-border-default p-4">
          <p className="text-xs text-text-ter">Signed in as admin</p>
        </div>
      </aside>
      <div className="min-w-0 flex-1 px-5 py-8 md:px-10 md:py-10">
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#B7791F]/20 bg-[#FAEEDA] p-4 md:hidden">
          <span className="text-lg text-[#B7791F]" aria-hidden>
            ⚠
          </span>
          <div>
            <p className="text-sm font-medium text-[#633806]">Best viewed on desktop</p>
            <p className="mt-0.5 text-xs text-[#B7791F]">
              The admin panel is optimised for larger screens.
            </p>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
