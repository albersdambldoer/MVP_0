import Image from "next/image";
import Link from "next/link";
import { getAllVideos } from "@/lib/data/videos";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";

export const metadata = { title: "All videos" };

export default function AdminAllVideosPage() {
  const videos = getAllVideos();
  return (
    <div>
      <h1 className="font-display text-3xl text-text-pri">All videos</h1>
      <p className="mt-1 text-sm text-text-sec">
        Browse every video in the current catalog (including mock data in development).
      </p>
      <div className="mb-4 mt-8">
        <input
          type="search"
          placeholder="Search (client-side)…"
          className="w-full max-w-md rounded-xl border border-border-default bg-bg-surface px-4 py-2 text-sm"
          disabled
        />
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border-default bg-bg-surface">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b border-border-default bg-bg-subtle text-text-ter">
            <tr>
              <th className="px-3 py-3">Thumb</th>
              <th className="px-3 py-3">Title</th>
              <th className="px-3 py-3">Creator</th>
              <th className="px-3 py-3">Category</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {videos.map((v) => (
              <tr key={v.id} className="border-b border-border-default last:border-0">
                <td className="px-3 py-2">
                  <div className="relative h-9 w-16 overflow-hidden rounded-lg bg-bg-subtle">
                    {v.thumbnail_url ? (
                      <Image
                        src={v.thumbnail_url}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    ) : null}
                  </div>
                </td>
                <td className="max-w-[200px] truncate px-3 py-2 font-medium text-text-pri">
                  {v.title}
                </td>
                <td className="px-3 py-2 text-xs text-text-sec">
                  {v.creator?.display_name ?? "—"}
                </td>
                <td className="px-3 py-2">
                  {v.category?.name ? (
                    <Badge variant="category" className="text-[10px]">
                      {v.category.name}
                    </Badge>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-3 py-2">
                  <span className="text-xs text-text-sec">{v.status}</span>
                </td>
                <td className="px-3 py-2">
                  <Link
                    href={`/watch?v=${v.id}`}
                    className={buttonVariants({ variant: "ghost", size: "sm" })}
                  >
                    Preview
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
