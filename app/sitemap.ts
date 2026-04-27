import type { MetadataRoute } from "next";
import { NAV_CATEGORIES } from "@/lib/nav-categories";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/watch",
    "/collections",
    "/pricing",
    "/upload",
    "/favorites",
    "/login",
    "/register",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : path === "/collections" ? 0.9 : 0.7,
  }));

  const categoryRoutes = NAV_CATEGORIES.map((c) => ({
    url: `${base}/watch?category=${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...categoryRoutes];
}
