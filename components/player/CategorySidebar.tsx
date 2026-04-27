"use client";

const categories = [
  "Rain",
  "Fireplace",
  "City walks",
  "Cooking",
  "Driving",
  "Nature",
  "Studying",
];

export interface CategorySidebarProps {
  activeSlug?: string;
  onSelect?: (slug: string) => void;
}

export function CategorySidebar({
  activeSlug = "rain",
  onSelect,
}: CategorySidebarProps) {
  return (
    <aside
      className="hidden w-52 shrink-0 flex-col gap-1 border-l border-white/10 bg-[#0D0D0D]/95 py-8 pl-6 pr-4 text-white/80 lg:flex"
      aria-label="Categories"
    >
      <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.08em] text-white/50">
        Browse
      </p>
      <ul className="space-y-1">
        {categories.map((name) => {
          const slug = name.toLowerCase().replace(/\s+/g, "-");
          const active = slug === activeSlug;
          return (
            <li key={slug}>
              <button
                type="button"
                onClick={() => onSelect?.(slug)}
                className={`w-full rounded-xl px-3 py-2 text-left text-sm transition-colors duration-200 ${
                  active
                    ? "bg-white/10 text-white"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                {name}
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
