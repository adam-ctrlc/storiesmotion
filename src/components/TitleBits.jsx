"use client";

import Link from "next/link";
import { Check, Play, Plus, Star } from "lucide-react";
import { rememberChosen } from "@/components/player/WatchArtwork";
import { formatRating, formatRuntime, typeLabel } from "@/lib/titles";
import { useMyList } from "@/lib/use-my-list";

/** Every link that starts a title, whatever it looks like. */
export function PlayLink({ title, onNavigate, ...props }) {
  return (
    <Link
      href={`/movie/${title.id}/watch`}
      // Loads the whole player ahead, so it opens without a wait.
      prefetch
      onNavigate={() => {
        rememberChosen(title);
        onNavigate?.();
      }}
      {...props}
    />
  );
}

export function PlayButton({ title, onNavigate, className = "rounded-full" }) {
  return (
    <PlayLink
      title={title}
      onNavigate={onNavigate}
      className={`inline-flex items-center justify-center gap-2 bg-white px-6 py-2 font-semibold text-black transition-colors hover:bg-white/80 sm:px-7 sm:py-2.5 ${className}`}
    >
      <Play className="h-6 w-6 fill-current" />
      Play
    </PlayLink>
  );
}

export const roundButton =
  "flex shrink-0 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-inset ring-white/15 backdrop-blur-md transition-colors hover:bg-white/25";

export function MyListButton({ title, className = "h-10 w-10" }) {
  const { has, toggle } = useMyList();
  const saved = has(title.id);
  const Icon = saved ? Check : Plus;
  return (
    <button
      type="button"
      onClick={() => toggle(title.id)}
      aria-pressed={saved}
      aria-label={`${saved ? "Remove" : "Add"} ${title.title} ${
        saved ? "from" : "to"
      } My List`}
      title={saved ? "Remove from My List" : "Add to My List"}
      className={`${roundButton} ${className}`}
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}

/** Critic score, rating, year, runtime and type. Only shows what the API returned. */
export function TitleMeta({ title, className = "" }) {
  const rating = formatRating(title);
  const runtime = formatRuntime(title.runtime_minutes);
  return (
    <div
      className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 ${className}`}
    >
      {title.critic_score > 0 && (
        <span className="font-semibold text-green-400">
          {title.critic_score}% critics
        </span>
      )}
      {rating && (
        <span className="flex items-center gap-1 font-semibold text-white">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {rating}
        </span>
      )}
      {title.year && <span>{title.year}</span>}
      {runtime && <span>{runtime}</span>}
      <span className="rounded-full bg-white/15 px-2.5 text-[0.85em] leading-6 text-white">
        {typeLabel(title)}
      </span>
    </div>
  );
}

export function GenreList({ title, className = "" }) {
  const genres = (title.genre_names || []).slice(0, 3);
  if (genres.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`}>
      {genres.map((genre) => (
        <li key={genre} className="rounded-full bg-white/10 px-2.5 py-1">
          {genre}
        </li>
      ))}
    </ul>
  );
}
