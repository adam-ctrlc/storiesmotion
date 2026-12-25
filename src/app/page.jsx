import { Suspense } from "react";
import { connection } from "next/server";
import HomePage from "@/components/HomePage";
import { HomeSkeleton } from "@/components/Skeletons";
import { getCatalogTitles } from "@/lib/catalog";

async function Home() {
  // Rendered per request, so the HTML matches ?view=, ?search= and ?title=.
  await connection();
  return <HomePage initialTitles={await getCatalogTitles()} />;
}

export default function Page() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <Home />
    </Suspense>
  );
}
