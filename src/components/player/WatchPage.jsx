"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Player from "@/components/player/Player";
import { WatchSkeleton } from "@/components/Skeletons";
import { api } from "@/lib/api";

/** Plays `initial` right away, or looks the title up when the server had none. */
export default function WatchPage({ id, initial, pool }) {
  const [movie, setMovie] = useState(initial ?? null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (initial) return;
    let active = true;
    api
      .getCached(`/movies/${id}`)
      .then(({ data }) => {
        if (!active) return;
        if (data?.title) setMovie(data);
        else setFailed(true);
      })
      .catch((error) => {
        console.error("Error fetching movie details:", error);
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [id, initial]);

  if (failed) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-6 text-center text-white">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          This title can&apos;t be played
        </h1>
        <p className="pb-7 pt-3 text-neutral-300">
          It may not exist, or the catalog may be unavailable right now.
        </p>
        <Link
          href="/"
          className="rounded-full bg-white px-7 py-2.5 font-semibold text-black transition-colors hover:bg-white/80"
        >
          Back to Home
        </Link>
      </main>
    );
  }

  return movie ? <Player movie={movie} pool={pool} /> : <WatchSkeleton />;
}
