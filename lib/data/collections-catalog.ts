import { getCollectionBySlug, getAllVideos } from "@/lib/data/videos";
import type { VideoWithRelations } from "@/types";
import { enrichVideo } from "@/lib/data/video-helpers";

export type CollectionIconKey =
  | "windows"
  | "cooking"
  | "fire"
  | "rain"
  | "nature"
  | "walks"
  | "oceans"
  | "night"
  | "study"
  | "studio";

export interface CatalogCollection {
  id: string;
  name: string;
  slug: string;
  description: string;
  premium_only: boolean;
  sort_order: number;
  iconKey: CollectionIconKey;
  displayVideoCount: number;
}

export const CATALOG: CatalogCollection[] = [
  {
    id: "cat-windows",
    name: "Windows & light",
    slug: "windows",
    description: "Soft sun through glass, curtains, and quiet rooms.",
    premium_only: false,
    sort_order: 0,
    iconKey: "windows",
    displayVideoCount: 18,
  },
  {
    id: "cat-cooking",
    name: "Cooking & kitchens",
    slug: "cooking",
    description: "Slow food, steam, pans, and unhurried prep.",
    premium_only: false,
    sort_order: 1,
    iconKey: "cooking",
    displayVideoCount: 32,
  },
  {
    id: "c2",
    name: "Fireplace & warmth",
    slug: "fire",
    description: "Hearth, embers, and the quiet company of a warm flame.",
    premium_only: true,
    sort_order: 2,
    iconKey: "fire",
    displayVideoCount: 22,
  },
  {
    id: "c1",
    name: "Rain & weather",
    slug: "rain",
    description: "Rainfall from rooftops, windows, and open roads.",
    premium_only: false,
    sort_order: 3,
    iconKey: "rain",
    displayVideoCount: 28,
  },
  {
    id: "cat-nature",
    name: "Nature & fields",
    slug: "nature",
    description: "Forests, paths, and open air without a rush.",
    premium_only: false,
    sort_order: 4,
    iconKey: "nature",
    displayVideoCount: 24,
  },
  {
    id: "c3",
    name: "City walks",
    slug: "walks",
    description: "A calm pace through streets, trams, and golden hours.",
    premium_only: false,
    sort_order: 5,
    iconKey: "walks",
    displayVideoCount: 30,
  },
  {
    id: "cat-oceans",
    name: "Oceans & shore",
    slug: "oceans",
    description: "Waves, tide, and slow horizons over water.",
    premium_only: false,
    sort_order: 6,
    iconKey: "oceans",
    displayVideoCount: 20,
  },
  {
    id: "cat-study",
    name: "Study & focus",
    slug: "study",
    description: "Libraries, desk rain, and spaces for deep work.",
    premium_only: false,
    sort_order: 7,
    iconKey: "study",
    displayVideoCount: 14,
  },
  {
    id: "cat-night",
    name: "Night & lamps",
    slug: "night",
    description: "Street lamps, quiet rooms, and the mood after dark.",
    premium_only: false,
    sort_order: 8,
    iconKey: "night",
    displayVideoCount: 16,
  },
  {
    id: "cat-studio",
    name: "Studio sessions",
    slug: "studio",
    description: "Curated, longer-form slow scenes from our creators.",
    premium_only: true,
    sort_order: 9,
    iconKey: "studio",
    displayVideoCount: 14,
  },
];

const FREE_EIGHT: readonly string[] = [
  "windows",
  "cooking",
  "rain",
  "nature",
  "walks",
  "oceans",
  "study",
  "night",
] as const;

function slugFromRow(slug: string): VideoWithRelations[] {
  const row = getCollectionBySlug(slug);
  if (row?.videos?.length) {
    return row.videos.map((v) => enrichVideo({ ...v }));
  }
  return [];
}

export function getFreeCatalogForLanding() {
  return FREE_EIGHT.map((slug) => CATALOG.find((c) => c.slug === slug)!).filter(Boolean);
}

export function getPremiumCTACollection() {
  return CATALOG.find((c) => c.premium_only && c.slug === "fire") ?? CATALOG[2];
}

export function listAllCollections() {
  return CATALOG;
}

export function getFreeSidebarSlugs() {
  return CATALOG.filter((c) => !c.premium_only)
    .sort((a, b) => a.sort_order - b.sort_order)
    .slice(0, 6);
}

function clonePoolForSlug(slug: string, minLen: number): VideoWithRelations[] {
  const pool = getAllVideos();
  if (pool.length === 0) return [];
  const out: VideoWithRelations[] = [];
  let j = 0;
  for (let i = 0; i < minLen; i++) {
    const src = pool[i % pool.length]!;
    out.push(
      enrichVideo({
        ...src,
        id: `${src.id}-${slug}-${i}-${j++}`,
        title: `${src.title} (${slug})`,
      }),
    );
  }
  return out;
}

export function getVideosForCollectionSlug(
  slug: string,
  opts: { userPlan: "free" | "premium" },
): { items: (VideoWithRelations & { serverLocked: boolean })[]; total: number } {
  const fromRow = slugFromRow(slug);
  const minVideos = 8;
  const base =
    fromRow.length >= 4
      ? fromRow
      : fromRow.length > 0
        ? [
            ...fromRow,
            ...clonePoolForSlug(
              slug,
              Math.max(0, minVideos - fromRow.length),
            ),
          ]
        : clonePoolForSlug(slug, minVideos);
  const total = base.length;
  const FREE_GRACE = 4;
  const items = base.map((v, i) => {
    const serverLocked = opts.userPlan === "free" && i >= FREE_GRACE;
    return { ...v, serverLocked };
  });
  return { items, total };
}

export function applyClientFilters(
  items: (VideoWithRelations & { serverLocked: boolean })[],
  opts: { sort: string; duration?: string; country?: string },
) {
  let out = [...items];
  const d = opts.duration;
  if (d && d !== "any") {
    out = out.filter((v) => {
      const s = v.duration_seconds;
      if (s == null) return true;
      if (d === "under30") return s < 30 * 60;
      if (d === "30-60") return s >= 30 * 60 && s < 60 * 60;
      if (d === "hour+") return s >= 60 * 60;
      return true;
    });
  }
  if (opts.country?.trim()) {
    const q = opts.country.trim().toLowerCase();
    out = out.filter(
      (v) =>
        (v.country && v.country.toLowerCase().includes(q)) ||
        (v.city && v.city.toLowerCase().includes(q)),
    );
  }
  if (opts.sort === "views") {
    out.sort((a, b) => b.view_count - a.view_count);
  } else if (opts.sort === "az" || opts.sort === "a-z") {
    out.sort((a, b) => a.title.localeCompare(b.title));
  }
  return out;
}
