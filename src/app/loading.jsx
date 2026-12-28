import VideoGridSkeleton from "@/app/components/VideoGridSkeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="h-36 w-full rounded-3xl skeleton-shimmer" />
      <div className="flex gap-2">
        <div className="h-8 w-16 rounded-full skeleton-shimmer" />
        <div className="h-8 w-24 rounded-full skeleton-shimmer" />
        <div className="h-8 w-20 rounded-full skeleton-shimmer" />
      </div>
      <VideoGridSkeleton count={8} />
    </div>
  );
}
