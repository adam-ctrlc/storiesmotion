import { Suspense } from "react";
import { WatchSkeleton } from "@/components/Skeletons";
import WatchPage from "@/components/player/WatchPage";
import { getCatalogTitles } from "@/lib/catalog";

async function Watch({ params }) {
  const { id } = await params;
  const titles = await getCatalogTitles();
  return (
    <WatchPage
      key={id}
      id={id}
      initial={titles.find((t) => String(t.id) === id)}
      pool={titles}
    />
  );
}

export default function WatchMovie({ params }) {
  return (
    <Suspense fallback={<WatchSkeleton />}>
      <Watch params={params} />
    </Suspense>
  );
}
