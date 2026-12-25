import WatchArtwork from "@/components/player/WatchArtwork";

function Box({ className = "" }) {
  return <div className={`animate-pulse rounded-2xl bg-white/[0.08] ${className}`} />;
}

const CARD = "aspect-video shrink-0 card-width";

function RowSkeleton() {
  return (
    <div className="space-y-3">
      <Box className="h-6 w-44" />
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <Box key={i} className={CARD} />
        ))}
      </div>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="min-h-screen bg-canvas">
      <div className="hero relative bg-gradient-to-t from-canvas to-white/[0.05]">
        <div className="hero-text gutter absolute inset-x-0 space-y-4">
          <Box className="h-12 w-3/5 max-sm:mx-auto sm:h-16 sm:w-2/5" />
          <Box className="h-4 w-1/3 max-sm:mx-auto sm:w-1/4" />
          <Box className="h-[3.125rem] w-full !rounded-full sm:w-72" />
        </div>
      </div>
      <div className="hero-merge gutter relative space-y-10 pb-24">
        <RowSkeleton />
        <RowSkeleton />
        <RowSkeleton />
      </div>
    </div>
  );
}

export function MovieDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-[1400px] overflow-hidden rounded-t-[1.75rem] bg-panel max-lg:mt-16 md:max-lg:mt-20 lg:mt-24 lg:w-[calc(100%-7rem)] lg:rounded-[2rem]">
        <Box className="aspect-[4/3] w-full !rounded-none sm:aspect-auto sm:h-[min(56vh,520px)]" />
        <div className="space-y-3 p-6 sm:p-10">
          <Box className="h-5 w-1/3" />
          <Box className="h-4 w-full" />
          <Box className="h-4 w-2/3" />
        </div>
      </div>
    </div>
  );
}

export function SearchResultsSkeleton({ count = 12 }) {
  return (
    <div role="status" aria-label="Searching" className="title-grid">
      {Array.from({ length: count }).map((_, i) => (
        <Box key={i} className="aspect-video w-full" />
      ))}
    </div>
  );
}

export function WatchSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading player"
      className="relative h-dvh w-full overflow-hidden bg-black"
    >
      <WatchArtwork />
      <div className="absolute inset-x-2 bottom-2 h-24 rounded-full bg-black/30 ring-1 ring-white/10 sm:inset-x-6 sm:bottom-6 sm:h-[6.6rem] short:inset-x-3 short:bottom-3 short:h-[5.9rem]" />
    </div>
  );
}
