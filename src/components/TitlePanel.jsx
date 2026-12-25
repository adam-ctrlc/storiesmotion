"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, Facebook, Twitter } from "lucide-react";
import TitleImage from "@/components/TitleImage";
import TrailerBackdrop from "@/components/TrailerBackdrop";
import { MyListButton, PlayButton, TitleMeta } from "@/components/TitleBits";
import { SHARE, SITE } from "@/config";
import { api } from "@/lib/api";
import {
  backdropOf,
  formatRating,
  isSeries,
  languageName,
  similarTitles,
  youtubeId,
} from "@/lib/titles";

const names = (people) => [...new Set(people.map((p) => p.name))].join(", ");

function Fact({ label, children }) {
  if (!children) return null;
  return (
    <p>
      <span className="text-neutral-400">{label}: </span>
      <span className="text-neutral-100">{children}</span>
    </p>
  );
}

function ShareButtons({ title }) {
  const [copied, setCopied] = useState(false);
  const url = () => `${window.location.origin}/movie/${title.id}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy link:", error);
    }
  };

  const share = (build) =>
    window.open(
      build(
        encodeURIComponent(url()),
        encodeURIComponent(`Check out "${title.title}" on ${SITE.name}!`)
      ),
      "_blank",
      "noopener,width=600,height=400"
    );

  const button =
    "inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white transition-colors hover:bg-white/20";
  return (
    <div className="flex flex-wrap gap-2 pt-3">
      <button type="button" onClick={copy} className={button}>
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        {copied ? "Link copied" : "Copy link"}
      </button>
      <button
        type="button"
        onClick={() => share(SHARE.facebook)}
        className={button}
      >
        <Facebook className="h-4 w-4" />
        Facebook
      </button>
      <button
        type="button"
        onClick={() => share(SHARE.twitter)}
        className={button}
      >
        <Twitter className="h-4 w-4" />
        Twitter
      </button>
    </div>
  );
}

function SimilarCard({ title, onSelect }) {
  const image = backdropOf(title);
  const rating = formatRating(title);
  return (
    <article className="group/card relative">
      <Link
        href={`/movie/${title.id}`}
        prefetch={false}
        onClick={(event) => {
          if (!onSelect || event.metaKey || event.ctrlKey || event.shiftKey)
            return;
          event.preventDefault();
          onSelect(title);
        }}
        className="relative block aspect-video overflow-hidden rounded-2xl bg-raised"
      >
        <TitleImage
          src={image}
          sizes="(min-width: 64rem) 260px, (min-width: 40rem) 30vw, 46vw"
          maxWidth={500}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out group-hover/card:scale-[1.06]"
        />
        <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/30 to-transparent p-3">
          <span className="line-clamp-2 text-sm font-bold leading-tight">
            {title.title}
          </span>
          <span className="pt-0.5 text-xs text-neutral-300">
            {[rating && `★ ${rating}`, title.year].filter(Boolean).join("  ·  ")}
          </span>
        </span>
      </Link>
      <MyListButton
        title={title}
        className="absolute right-2 top-2 h-8 w-8 sm:opacity-0 sm:focus-visible:opacity-100 sm:group-hover/card:opacity-100"
      />
    </article>
  );
}

function SimilarTitles({ title, pool, onSelect }) {
  const similar = similarTitles(title, pool, 10);
  if (similar.length === 0)
    return <p className="text-neutral-400">No similar titles right now.</p>;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {similar.map((t) => (
        <SimilarCard key={t.id} title={t} onSelect={onSelect} />
      ))}
    </div>
  );
}

function CastGrid({ cast = [], loading }) {
  const people = cast.slice(0, 20);
  if (people.length === 0)
    return (
      <p className="text-neutral-400">
        {loading ? "Loading the cast…" : "No cast is listed for this title."}
      </p>
    );
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-x-3 gap-y-5">
      {people.map((person, i) => (
        <li key={`${person.name}-${i}`} className="text-center text-sm">
          <span className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-raised text-xl font-semibold text-neutral-400">
            {person.headshot ? (
              <img
                src={person.headshot}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              person.name?.[0]
            )}
          </span>
          <p className="pt-2 font-medium leading-tight">{person.name}</p>
          <p className="line-clamp-2 pt-0.5 text-xs text-neutral-400">
            {person.character}
          </p>
        </li>
      ))}
    </ul>
  );
}

function Trailer({ videoId, name }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.scrollIntoView({ behavior: "smooth", block: "end" });
  }, []);
  return (
    <iframe
      ref={ref}
      src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0`}
      title={`${name} full trailer`}
      allowFullScreen
      className="mx-auto aspect-video w-full max-w-4xl scroll-mb-8 rounded-3xl bg-black"
    />
  );
}

function Details({ title }) {
  const crew = title.crew || [];
  const directors = crew.filter((p) => /director/i.test(p.job || ""));
  const writers = crew.filter((p) => /writer|screenplay/i.test(p.job || ""));
  const others = crew.filter(
    (p) => !directors.includes(p) && !writers.includes(p)
  );
  return (
    <div className="space-y-6 text-sm leading-relaxed">
      <div className="grid gap-x-10 gap-y-2.5 sm:grid-cols-2">
        <Fact label="Genres">{title.genre_names?.join(", ")}</Fact>
        <Fact label={directors.length > 1 ? "Directors" : "Director"}>
          {names(directors)}
        </Fact>
        <Fact label={writers.length > 1 ? "Writers" : "Writer"}>
          {names(writers)}
        </Fact>
        <Fact label={isSeries(title) ? "Network" : "Studio"}>
          {title.network_names?.join(", ")}
        </Fact>
        <Fact label="Released">
          {title.release_date &&
            new Date(title.release_date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
              timeZone: "UTC",
            })}
        </Fact>
        <Fact label="Original language">
          {title.original_language && languageName(title.original_language)}
        </Fact>
        <Fact label="Crew">{names(others.slice(0, 12))}</Fact>
      </div>
      <ShareButtons title={title} />
    </div>
  );
}

function TabList({ tabs, current, onChange }) {
  const onKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = tabs.findIndex((t) => t.id === current);
    const next = (index + step + tabs.length) % tabs.length;
    onChange(tabs[next].id);
    event.currentTarget.children[next].focus();
  };
  return (
    <div
      role="tablist"
      aria-label="About this title"
      onKeyDown={onKeyDown}
      className="scrollbar-hide flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-white/10 p-1"
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          id={`tab-${t.id}`}
          aria-selected={t.id === current}
          aria-controls="title-tabpanel"
          tabIndex={t.id === current ? 0 : -1}
          onClick={() => onChange(t.id)}
          className="shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium text-neutral-300 transition-colors duration-150 hover:text-white focus-visible:-outline-offset-2 aria-selected:bg-white/20 aria-selected:text-white sm:px-5"
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Everything about one title. Used inside the pop-up on the home page and on
 * its own at /movie/[id]. `initial` is the list version of the title, shown
 * straight away while cast and crew load.
 */
export default function TitlePanel({ id, initial, pool, onSelect, onPlay }) {
  const [loaded, setLoaded] = useState(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState("similar");

  useEffect(() => {
    let active = true;
    setLoaded(null);
    setFailed(false);
    setTab("similar");
    api
      .getCached(`/movies/${id}`)
      .then(({ data }) => {
        if (!active) return;
        if (data?.title) setLoaded(data);
        else setFailed(true);
      })
      .catch((error) => {
        console.error("Error fetching title:", error);
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const title = loaded || initial;

  if (!title && failed) {
    return (
      <div className="px-6 py-24 text-center">
        <h1 id="title-heading" className="text-2xl font-semibold">
          We couldn&apos;t load this title
        </h1>
        <p className="pb-6 pt-2 text-neutral-400">
          It may not exist, or the catalog may be unavailable right now.
        </p>
        <Link
          href="/"
          className="inline-block rounded-full bg-white px-6 py-2.5 font-semibold text-black hover:bg-white/80"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  if (!title) {
    return (
      <div role="status" aria-label="Loading title" className="animate-pulse">
        <div className="aspect-[4/3] bg-white/5 sm:aspect-auto sm:h-[min(56vh,520px)]" />
        <div className="space-y-3 p-6 sm:p-10">
          <div className="h-5 w-1/3 rounded-full bg-white/10" />
          <div className="h-4 w-2/3 rounded-full bg-white/10" />
        </div>
      </div>
    );
  }

  const videoId = youtubeId(title.trailer);
  const stars = names((title.cast || []).slice(0, 4));
  const tabs = [
    { id: "similar", label: "More Like This" },
    { id: "cast", label: "Cast" },
    videoId && { id: "trailer", label: "Trailer" },
    { id: "details", label: "Details" },
  ].filter(Boolean);

  return (
    <>
      <div className="relative sm:flex sm:min-h-[min(56vh,520px)] sm:items-end">
        <div className="relative aspect-[4/3] sm:absolute sm:inset-0 sm:aspect-auto">
          <TrailerBackdrop
            key={id}
            title={title}
            active={tab !== "trailer"}
            sizes="(min-width: 1400px) 1400px, 100vw"
            imageClassName="object-[50%_20%]"
            buttonClassName="left-4 top-4 sm:bottom-9 sm:left-auto sm:right-9 sm:top-auto"
          />
          <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-panel/95 via-panel/45 to-transparent sm:block" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-panel to-transparent" />
        </div>

        <div className="relative z-10 -mt-24 space-y-3.5 px-4 pb-5 sm:mt-0 sm:max-w-2xl sm:px-10 sm:pb-8 sm:pt-20 short:space-y-2.5 short:px-6 short:pb-5 short:pt-12">
          <h1
            id="title-heading"
            className="text-balance text-4xl font-extrabold leading-none tracking-tight text-shadow-lg sm:text-5xl lg:text-6xl short:text-4xl"
          >
            {title.title}
          </h1>
          <TitleMeta title={title} className="text-sm text-neutral-200" />
          <p className="line-clamp-4 leading-relaxed text-neutral-100 sm:line-clamp-3 short:line-clamp-2">
            {title.plot_overview || "No description is available yet."}
          </p>
          {/* Keeps its line while the cast loads, so nothing below it jumps. */}
          <p className="min-h-5 truncate text-sm text-neutral-300">
            {stars && (
              <>
                <span className="text-neutral-400">Starring </span>
                {stars}
              </>
            )}
          </p>
          <div className="flex items-center gap-2.5">
            <PlayButton title={title} onNavigate={onPlay} />
            <MyListButton title={title} className="h-12 w-12" />
          </div>
        </div>
      </div>

      <div className="space-y-5 px-4 pb-8 sm:px-10 short:px-6">
        <TabList tabs={tabs} current={tab} onChange={setTab} />
        <div
          key={tab}
          role="tabpanel"
          id="title-tabpanel"
          aria-labelledby={`tab-${tab}`}
          className="tab-in min-h-64"
        >
          {tab === "similar" && (
            <SimilarTitles title={title} pool={pool} onSelect={onSelect} />
          )}
          {tab === "cast" && (
            <CastGrid cast={title.cast} loading={!loaded && !failed} />
          )}
          {tab === "trailer" && (
            <Trailer videoId={videoId} name={title.title} />
          )}
          {tab === "details" && <Details title={title} />}
        </div>
      </div>
    </>
  );
}
