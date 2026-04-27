import { Suspense } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PricingToasts } from "@/components/pricing/PricingToasts";

export const metadata = {
  title: "Pricing",
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-[1000px] px-5 py-24 md:px-8">
      <Suspense fallback={null}>
        <PricingToasts />
      </Suspense>
      <div className="text-center">
        <Badge variant="category" className="bg-accent-light text-accent-text">
          PRICING
        </Badge>
        <h1 className="mt-4 font-display text-5xl font-light text-text-pri">
          Simple, honest pricing
        </h1>
        <p className="mt-3 text-lg text-text-sec">Start free. Upgrade when you&apos;re ready.</p>
      </div>

      <div className="mt-16 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-border-default bg-bg-surface p-10">
          <p className="text-sm font-medium uppercase tracking-widest text-text-sec">Free</p>
          <p className="mt-4 font-display text-6xl font-light text-text-pri">
            $0<span className="text-base text-text-ter">/month</span>
          </p>
          <div className="my-8 border-t border-border-default" />
          <ul className="space-y-4 text-sm text-text-sec">
            <li className="flex gap-3">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              6 core categories
            </li>
            <li className="flex gap-3">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              Random video mode
            </li>
            <li className="flex gap-3">
              <X className="mt-0.5 h-4 w-4 shrink-0 text-text-ter" />
              All 10 categories
            </li>
            <li className="flex gap-3">
              <X className="mt-0.5 h-4 w-4 shrink-0 text-text-ter" />
              Favorites & playlists
            </li>
          </ul>
          <Button variant="secondary" className="mt-8 w-full" type="button" disabled>
            Get started free
          </Button>
        </div>

        <div className="rounded-3xl bg-accent p-10 text-white">
          <span className="inline-flex rounded-full bg-white/30 px-3 py-1 text-xs font-medium text-white">
            MOST POPULAR
          </span>
          <p className="mt-4 text-sm font-medium uppercase tracking-widest text-white/60">
            Premium
          </p>
          <p className="mt-4 font-display text-6xl font-light text-white">
            $5<span className="text-base text-white/50">/month</span>
          </p>
          <div className="my-8 border-t border-white/20" />
          <ul className="space-y-4 text-sm text-white/80">
            {[
              "All 10 categories",
              "Unlimited viewing",
              "Loop mode",
              "Favorites & playlists",
              "Priority support",
              "Future curated playlists",
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-white" />
                {t}
              </li>
            ))}
          </ul>
          <form action="/api/stripe/checkout" method="POST">
            <button
              type="submit"
              className="mt-8 w-full rounded-xl bg-white px-6 py-3 text-base font-medium text-accent transition-colors hover:bg-white/90"
            >
              Get Premium
            </button>
          </form>
        </div>
      </div>

      <p className="mt-16 text-center text-sm text-text-sec">
        Questions?{" "}
        <span className="text-accent">Open feedback</span> from any page (bottom-right).
      </p>
    </div>
  );
}
