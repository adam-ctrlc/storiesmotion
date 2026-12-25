import { Suspense } from "react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import TitlePanel from "@/components/TitlePanel";
import { getCatalogTitles } from "@/lib/catalog";

// Only popular titles are filled in here. Any other id is fetched by the browser
// through the rate-limited API, so random ids cannot use up Watchmode credits.
async function Details({ params }) {
  const { id } = await params;
  const pool = await getCatalogTitles();
  return (
    <TitlePanel
      key={id}
      id={id}
      initial={pool.find((t) => String(t.id) === id)}
      pool={pool}
    />
  );
}

export default function MovieDetails({ params }) {
  return (
    <div className="min-h-screen bg-canvas text-white">
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] overflow-hidden rounded-t-[1.75rem] bg-panel ring-1 ring-white/10 max-lg:mt-16 md:max-lg:mt-20 lg:mt-24 lg:w-[calc(100%-7rem)] lg:rounded-[2rem]">
        <Suspense fallback={<div className="min-h-screen" />}>
          <Details params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
