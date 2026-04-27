import Link from "next/link";
import {
  BookOpen,
  CloudRain,
  Coffee,
  Flame,
  Home,
  Moon,
  Palmtree,
  Play,
  Headphones,
  Lock,
  TreePine,
  Upload,
  Waves,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { getFreeCatalogForLanding, getPremiumCTACollection } from "@/lib/data/collections-catalog";
import type { CollectionIconKey } from "@/lib/data/collections-catalog";

const HERO_SRC =
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

const iconFor = (k: CollectionIconKey) => {
  const m: Record<CollectionIconKey, React.ReactNode> = {
    windows: <Home className="h-7 w-7 text-accent" />,
    cooking: <Coffee className="h-7 w-7 text-accent" />,
    fire: <Flame className="h-7 w-7 text-accent" />,
    rain: <CloudRain className="h-7 w-7 text-accent" />,
    nature: <TreePine className="h-7 w-7 text-accent" />,
    walks: <Palmtree className="h-7 w-7 text-accent" />,
    oceans: <Waves className="h-7 w-7 text-accent" />,
    night: <Moon className="h-7 w-7 text-accent" />,
    study: <BookOpen className="h-7 w-7 text-accent" />,
    studio: <Lock className="h-7 w-7 text-accent" />,
  };
  return m[k] ?? m.windows;
};

export function LandingPage() {
  const eight = getFreeCatalogForLanding();
  const premiumCard = getPremiumCTACollection();

  return (
    <div>
      <section className="relative min-h-screen bg-bg-base">
        <div
          className="pointer-events-none absolute left-0 top-0 h-[55vh] w-[60vw] max-w-2xl"
          style={{
            background:
              "radial-gradient(closest-side, rgba(45, 106, 79, 0.15) 0%, transparent 100%)",
          }}
          aria-hidden
        />
        <div className="relative z-[1] mx-auto flex min-h-screen max-w-[1400px] items-center gap-16 px-8 py-20 lg:grid lg:min-h-0 lg:grid-cols-2 lg:px-20">
          <div>
            <p className="mb-6 text-xs font-medium uppercase tracking-[0.2em] text-accent">
              SLOW DOWN · OBSERVE · BREATHE
            </p>
            <h1 className="max-w-2xl font-display text-[40px] font-light leading-[1.05] tracking-[-0.02em] text-text-pri md:text-[64px]">
              The world is more beautiful when you slow down.
            </h1>
            <p className="mt-6 max-w-[440px] text-[17px] leading-relaxed text-text-sec">
              Ambient Life is a curated video platform for relaxation, focus, and
              passive observation. Real places. Real routines. No algorithm.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                href="/collections"
                className={buttonVariants({ variant: "primary", size: "md" })}
              >
                Browse collections &rarr;
              </Link>
              <a
                href="#how-it-works"
                className={`${buttonVariants({ variant: "ghost", size: "md" })} border border-border-default`}
              >
                How it works
              </a>
            </div>
            <div className="mt-8 flex items-center gap-3">
              <div className="flex -space-x-2" aria-hidden>
                {["SK", "MT", "AL", "JD"].map((t, i) => (
                  <div
                    key={t}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-bg-subtle text-[10px] font-medium text-text-sec"
                    style={{ zIndex: 4 - i }}
                  >
                    {t}
                  </div>
                ))}
              </div>
              <p className="text-sm text-text-ter">
                Joined by thousands of people who slow down daily
              </p>
            </div>
          </div>
          <div className="relative w-full min-w-0">
            <div className="relative w-full overflow-hidden rounded-3xl border border-border-default aspect-[4/3]">
              <video
                className="h-full w-full object-cover"
                src={HERO_SRC}
                autoPlay
                muted
                loop
                playsInline
                aria-label="Ambient preview"
              />
            </div>
            <div className="absolute bottom-4 left-4 flex max-w-[90%] items-center gap-2 rounded-full border border-border-default bg-white/90 px-4 py-2 text-xs font-medium text-text-pri shadow-none backdrop-blur-md">
              <span
                className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-accent"
                aria-hidden
              />
              Live from Oslo, Norway
            </div>
          </div>
        </div>
      </section>

      <div className="w-full border-y border-border-default bg-bg-surface py-10">
        <div className="mx-auto flex max-w-5xl flex-col items-stretch justify-center gap-0 md:flex-row md:items-center">
          <div className="flex flex-1 flex-col items-center px-8 py-4 text-center md:border-r md:border-border-default">
            <span className="font-display text-3xl font-light text-text-pri">10</span>
            <span className="mt-1 text-sm text-text-sec">Collections</span>
          </div>
          <div className="flex flex-1 flex-col items-center border-t border-border-default px-8 py-4 text-center md:border-t-0 md:border-r md:border-border-default">
            <span className="font-display text-3xl font-light text-text-pri">200+</span>
            <span className="mt-1 text-sm text-text-sec">Videos</span>
          </div>
          <div className="flex flex-1 flex-col items-center border-t border-border-default px-8 py-4 text-center md:border-t-0">
            <span className="font-display text-3xl font-light text-text-pri">40+</span>
            <span className="mt-1 text-sm text-text-sec">Countries</span>
          </div>
        </div>
      </div>

      <section
        id="how-it-works"
        className="mx-auto max-w-[1200px] scroll-mt-24 px-8 py-24"
      >
        <p className="text-center text-xs font-medium uppercase tracking-[0.2em] text-text-ter">
          HOW IT WORKS
        </p>
        <h2 className="mt-3 text-center font-display text-4xl font-light text-text-pri">
          Simple by design.
        </h2>
        <div className="mt-16 grid grid-cols-1 gap-10 text-center md:grid-cols-3">
          {[
            {
              icon: <Play className="h-6 w-6 text-accent" />,
              title: "Browse Collections",
              body: "Choose from curated collections of ambient content — windows, cooking, fireplace, rain, nature, and more.",
            },
            {
              icon: <Headphones className="h-6 w-6 text-accent" />,
              title: "Set Your Mood",
              body: "Play original sound, ambient music, or both together. Adjust volume and loop your favourite moments.",
            },
            {
              icon: <Upload className="h-6 w-6 text-accent" />,
              title: "Share Your World",
              body: "Creators can upload their own ambient videos. All content is reviewed before going live.",
            },
          ].map((s) => (
            <div
              key={s.title}
              className="flex flex-col items-center gap-4"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-light">
                {s.icon}
              </div>
              <h3 className="text-lg font-medium text-text-pri">{s.title}</h3>
              <p className="max-w-[260px] text-sm leading-relaxed text-text-sec">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-8 py-24 bg-bg-subtle">
        <div className="mx-auto max-w-[1200px] text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-text-ter">COLLECTIONS</p>
          <h2 className="mt-3 font-display text-4xl font-light text-text-pri">
            Something for every mood.
          </h2>
          <p className="mt-3 text-base text-text-sec">Pick a feel — then let it hold the room.</p>
          <div className="mt-12 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {eight.map((c) => (
              <Link
                key={c.slug}
                href="/collections"
                className="cursor-pointer rounded-2xl border border-border-default bg-bg-surface p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-border-strong"
              >
                {iconFor(c.iconKey)}
                <h3 className="mt-4 font-display text-lg font-normal text-text-pri">
                  {c.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-text-sec">
                  {c.description}
                </p>
                <p className="mt-4 text-xs text-text-ter">
                  {c.displayVideoCount} videos
                </p>
              </Link>
            ))}
            <Link
              href="/pricing"
              className="col-span-2 flex cursor-pointer flex-col justify-between rounded-2xl border border-border-default bg-accent p-6 text-left text-white transition-all duration-300 hover:-translate-y-1 hover:opacity-95 lg:col-span-1"
            >
              <div className="flex items-center gap-2 text-white/90">
                <Lock className="h-6 w-6" strokeWidth={1.5} />
                <span className="text-lg font-medium">Premium Collections</span>
              </div>
              <p className="mt-2 text-sm text-white/80 line-clamp-2">
                Fireside warmth, premium-only studio cuts, and more. Unlock with
                Premium.
              </p>
              <p className="mt-4 text-xs text-white/60">{premiumCard.displayVideoCount} videos</p>
            </Link>
          </div>
          <div className="mt-10 flex justify-center">
            <Link
              href="/collections"
              className={buttonVariants({ variant: "primary", size: "md" })}
            >
              View all collections &rarr;
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-8 py-24">
        <h2 className="text-center font-display text-4xl font-light text-text-pri">
          What our community says
        </h2>
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              q: "I play Ambient Life in the background every morning while I work. It completely changed how I start my day.",
              name: "Sarah K.",
              role: "Designer",
            },
            {
              q: "Finally, something that isn't trying to grab my attention. Just calm, beautiful video.",
              name: "Marcus T.",
              role: "Writer",
            },
            {
              q: "The fireplace collection got me through an entire winter.",
              name: "Lena M.",
              role: "Teacher",
            },
          ].map((t) => (
            <div
              key={t.name}
              className="rounded-2xl border border-border-default bg-bg-surface p-8"
            >
              <p className="text-sm text-accent" aria-label="5 stars">
                {"★".repeat(5)}
              </p>
              <p className="mt-4 line-clamp-4 font-display text-lg font-light italic text-text-pri">
                {t.q}
              </p>
              <div className="mt-6 flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-accent-light text-center text-sm font-medium leading-8 text-accent">
                  {t.name[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-text-pri">{t.name}</p>
                  <p className="text-xs text-text-ter">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="px-8 py-24 text-center text-white" style={{ background: "var(--accent)" }}>
        <h2 className="font-display text-4xl font-light text-white sm:text-5xl">
          Ready to slow down?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-white/70">
          Join thousands of people who use Ambient Life for focus, relaxation, and
          calm.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/collections"
            className="inline-flex min-w-[200px] items-center justify-center rounded-xl bg-white px-8 py-4 font-medium text-accent transition-colors hover:bg-white/90"
          >
            Start for free
          </Link>
          <Link
            href="/pricing"
            className="inline-flex min-w-[200px] items-center justify-center rounded-xl border border-white/30 px-8 py-4 font-medium text-white transition-colors hover:bg-white/10"
          >
            Get Premium
          </Link>
        </div>
      </section>
    </div>
  );
}
