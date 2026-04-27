"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { HomeCategoryRow } from "@/types";
import { VideoCard } from "@/components/ui/VideoCard";
import { buttonVariants } from "@/components/ui/Button";

export interface CategoryRowProps {
  row: HomeCategoryRow;
}

export function CategoryRow({ row }: CategoryRowProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.add("opacity-100", "translate-y-0");
        el.classList.remove("opacity-0", "translate-y-3");
        io.disconnect();
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="opacity-0 translate-y-3 transition-all duration-500 ease-out"
    >
      <div className="mb-6 flex items-end justify-between gap-6">
        <h2 className="font-display text-2xl font-normal text-text-pri">
          {row.category.name}
        </h2>
        <Link
          href={`/watch?category=${row.category.slug}`}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          See all →
        </Link>
      </div>
      <div className="grid auto-cols-[280px] grid-flow-col gap-5 overflow-x-auto scroll-smooth pb-4 scrollbar-none snap-x snap-mandatory">
        {row.videos.map((video, i) => (
          <div
            key={`${video.id}-${i}`}
            className="snap-start"
            style={{ transitionDelay: `${Math.min(i, 7) * 50}ms` }}
          >
            <VideoCard video={video} />
          </div>
        ))}
      </div>
    </section>
  );
}
