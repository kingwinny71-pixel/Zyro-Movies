export function MovieRowSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-8">
      <div className="h-7 w-48 rounded skeleton-shimmer mb-5" />
      <div className="flex gap-5 overflow-hidden">
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className="w-[165px] sm:w-[195px] md:w-[215px] shrink-0">
            <div className="aspect-[2/3] w-full rounded-lg skeleton-shimmer ring-1 ring-white/[0.06]" />
            <div className="h-4 w-3/4 rounded skeleton-shimmer mt-3" />
            <div className="h-3 w-1/2 rounded skeleton-shimmer mt-2" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="relative w-full min-h-[72vh] bg-[#141414] flex items-end overflow-hidden">
      <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pb-20">
        <div className="h-4 w-36 rounded skeleton-shimmer mb-4" />
        <div className="h-14 w-96 max-w-full rounded skeleton-shimmer mb-4" />
        <div className="h-4 w-72 max-w-full rounded skeleton-shimmer mb-6" />
        <div className="flex gap-3">
          <div className="h-11 w-32 rounded-md skeleton-shimmer" />
          <div className="h-11 w-32 rounded-md skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}

export function MovieGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-8 sm:gap-x-5">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="w-full">
          <div className="aspect-[2/3] w-full rounded-lg skeleton-shimmer ring-1 ring-white/[0.06]" />
          <div className="h-4 w-3/4 rounded skeleton-shimmer mt-3" />
          <div className="h-3 w-1/2 rounded skeleton-shimmer mt-2" />
        </div>
      ))}
    </div>
  );
}

export function CategoryGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="h-36 rounded-lg skeleton-shimmer border border-white/[0.06]" />
      ))}
    </div>
  );
}
