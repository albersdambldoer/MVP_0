import { Skeleton, SkeletonRow } from "@/components/ui/Skeleton";

export default function RootLoading() {
  return (
    <div className="mx-auto max-w-[1400px] px-6 py-12">
      <Skeleton className="aspect-video w-full max-h-[75vh] rounded-3xl" rounded="3xl" />
      <div className="mt-16 space-y-12">
        <div className="flex items-end justify-between gap-8">
          <Skeleton className="h-10 w-48 rounded-2xl" rounded="2xl" />
          <Skeleton className="h-9 w-24 rounded-xl" />
        </div>
        <SkeletonRow />
      </div>
    </div>
  );
}
