export default function VideoGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#12121a]"
        >
          <div className="aspect-video w-full skeleton-shimmer" />
          <div className="space-y-2.5 p-3.5">
            <div className="h-4 w-11/12 rounded skeleton-shimmer" />
            <div className="h-4 w-2/3 rounded skeleton-shimmer" />
            <div className="flex gap-2 pt-1">
              <div className="h-5 w-14 rounded-md skeleton-shimmer" />
              <div className="h-5 w-16 rounded-md skeleton-shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
