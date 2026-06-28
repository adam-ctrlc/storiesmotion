function Box({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-white/[0.06] ${className}`} />;
}

function RowSkeleton({ wide = false }) {
  return (
    <div className="space-y-4">
      <Box className="h-7 w-48" />
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="shrink-0 space-y-2">
            <Box
              className={
                wide ? "h-[169px] w-[300px]" : "h-[255px] w-[150px] sm:w-[170px]"
              }
            />
            <Box className="h-4 w-3/4" />
            <Box className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <div className="relative h-[88vh] w-full overflow-hidden">
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-white/[0.05] via-white/[0.02] to-transparent" />
        <div className="relative flex h-full items-end">
          <div className="mx-auto w-full max-w-[1920px] px-4 pb-28 sm:px-8 lg:px-12">
            <div className="max-w-2xl space-y-5">
              <Box className="h-16 w-3/4" />
              <Box className="h-5 w-1/3" />
              <Box className="h-4 w-full max-w-xl" />
              <Box className="h-4 w-2/3 max-w-md" />
              <div className="flex gap-3 pt-2">
                <Box className="h-12 w-32 rounded-full" />
                <Box className="h-12 w-36 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="relative z-20 space-y-12 px-4 pb-24 pt-12 sm:px-8 lg:px-12">
        <RowSkeleton />
        <RowSkeleton wide />
        <RowSkeleton />
      </div>
    </div>
  );
}

export function MovieDetailSkeleton() {
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <div className="relative h-[92vh] w-full overflow-hidden">
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-white/[0.05] via-white/[0.02] to-transparent" />
        <div className="relative flex h-full items-end">
          <div className="mx-auto w-full max-w-[1920px] px-4 pb-28 sm:px-8 lg:px-12">
            <div className="max-w-3xl space-y-5">
              <Box className="h-16 w-2/3" />
              <Box className="h-5 w-1/2" />
              <Box className="h-4 w-full max-w-2xl" />
              <Box className="h-4 w-3/4 max-w-xl" />
              <div className="flex gap-3 pt-2">
                <Box className="h-12 w-32 rounded-full" />
                <Box className="h-12 w-12 rounded-full" />
                <Box className="h-12 w-32 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-[1920px] space-y-16 px-4 pb-24 pt-12 sm:px-8 lg:px-12">
        <Box className="h-28 w-full rounded-2xl" />
        <div className="space-y-5">
          <Box className="h-7 w-40" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Box key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SearchResultsSkeleton({ count = 14 }) {
  return (
    <div className="grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Box className="aspect-[2/3] w-full" />
          <Box className="h-4 w-3/4" />
          <Box className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function WatchSkeleton() {
  return (
    <div className="relative h-screen w-full overflow-hidden bg-black">
      <div className="absolute inset-0 animate-pulse bg-white/[0.03]" />
      <div className="absolute inset-x-0 top-0 p-5 sm:p-6">
        <Box className="h-10 w-10 rounded-full" />
      </div>
      <div className="absolute inset-x-0 bottom-0 space-y-4 px-5 pb-7 sm:px-8">
        <div className="max-w-2xl space-y-2">
          <Box className="h-10 w-1/2" />
          <Box className="h-4 w-1/3" />
          <Box className="h-3 w-2/3" />
        </div>
        <Box className="h-1.5 w-full rounded-full" />
        <div className="flex items-center justify-between">
          <div className="flex gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Box key={i} className="h-7 w-7 rounded-full" />
            ))}
          </div>
          <Box className="h-6 w-6 rounded-full" />
        </div>
      </div>
    </div>
  );
}
