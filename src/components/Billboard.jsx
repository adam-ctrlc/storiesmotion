"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import TitleImage from "@/components/TitleImage";
import TrailerBackdrop from "@/components/TrailerBackdrop";
import { MyListButton, PlayButton, TitleMeta } from "@/components/TitleBits";
import { backdropOf, posterOf } from "@/lib/titles";

/** The featured title: a poster card on phones, a full-bleed trailer above that. */
/** Play and More Info as one control: a shared border, split down the middle. */
function PlayAndInfo({ title, onOpen, infoLabel, className = "" }) {
  return (
    <div
      className={`rounded-full border border-white/25 bg-black/40 p-1 backdrop-blur-md ${className}`}
    >
      <PlayButton title={title} className="flex-1 rounded-full" />
      <button
        type="button"
        onClick={() => onOpen(title)}
        className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-2 font-semibold text-white transition-colors hover:bg-white/15 sm:px-7 sm:py-2.5"
      >
        <Info className="h-6 w-6" />
        {infoLabel}
      </button>
    </div>
  );
}

export default function Billboard({ title, picks, onPick, paused, onOpen }) {
  const poster = posterOf(title);

  // The artwork being replaced stays underneath while the new one fades in.
  const [shown, setShown] = useState(title);
  const [leaving, setLeaving] = useState(null);
  if (shown.id !== title.id) {
    setLeaving(shown);
    setShown(title);
  }

  return (
    <>
      <section className="hero relative sm:hidden">
        <div className="hero-art absolute inset-0">
          <TitleImage
            key={title.id}
            src={poster}
            sizes="max(100vw, 67vh)"
            maxWidth={780}
            priority
            skipMedia="(min-width: 40rem)"
            className="h-full w-full object-cover object-top"
          />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-4/5 bg-gradient-to-t from-canvas from-35% via-canvas/70 via-60% to-transparent" />
        </div>
        <div className="hero-text gutter absolute inset-x-0 space-y-4">
          <h1 className="text-balance text-center text-4xl font-extrabold leading-none tracking-tight text-shadow-lg">
            {title.title}
          </h1>
          <TitleMeta
            title={title}
            className="justify-center text-sm text-neutral-200"
          />
          <div className="flex items-center gap-2">
            <PlayAndInfo
              title={title}
              onOpen={onOpen}
              infoLabel="Info"
              className="flex flex-1"
            />
            <MyListButton title={title} className="h-[3.125rem] w-[3.125rem]" />
          </div>
        </div>
      </section>

      <section className="hero relative hidden sm:block">
        <div className="hero-art absolute inset-0">
          {leaving && (
            <TitleImage
              src={backdropOf(leaving)}
              sizes="100vw"
              priority
              skipMedia="(max-width: 39.99rem)"
              className="absolute inset-0 h-full w-full object-cover object-[50%_20%]"
            />
          )}
          <div
            key={title.id}
            onAnimationEnd={() => setLeaving(null)}
            className={`absolute inset-0 ${leaving ? "hero-in" : ""}`}
          >
            <TrailerBackdrop
              title={title}
              active={!paused}
              minWidth={640}
              skipMedia="(max-width: 39.99rem)"
              imageClassName="object-[50%_20%]"
              buttonClassName="right-8 top-24 lg:right-14"
            />
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 to-transparent" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/75 via-black/20 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-canvas from-10% via-canvas/65 via-45% to-transparent" />
        </div>

        <div className="hero-text gutter absolute inset-x-0 flex items-end justify-between gap-10">
          <div
            key={title.id}
            className={`max-w-xl space-y-4 short:space-y-2.5 ${leaving ? "hero-in" : ""}`}
          >
            <h1 className="text-balance text-5xl font-extrabold leading-none tracking-tight text-shadow-lg lg:text-7xl short:text-4xl">
              {title.title}
            </h1>
            <TitleMeta title={title} className="text-sm text-neutral-200" />
            {title.plot_overview && (
              <p className="line-clamp-3 text-base short:hidden leading-snug text-white text-shadow lg:text-lg">
                {title.plot_overview}
              </p>
            )}
            <div className="flex items-center gap-3 pt-1">
              <PlayAndInfo
                title={title}
                onOpen={onOpen}
                infoLabel="More Info"
                className="inline-flex"
              />
              <MyListButton title={title} className="h-[3.375rem] w-[3.375rem]" />
            </div>
          </div>

          <div
            role="group"
            aria-label="Featured titles"
            className="hidden shrink-0 gap-3.5 pb-1 pr-1.5 xl:flex"
          >
            {picks.map((pick) => (
              <button
                key={pick.id}
                type="button"
                onClick={() => onPick(pick.id)}
                aria-pressed={pick.id === title.id}
                aria-label={`Feature ${pick.title}`}
                title={pick.title}
                className="aspect-video w-24 overflow-hidden rounded-xl brightness-[0.55] transition-[filter,scale,box-shadow] duration-300 ease-out hover:brightness-90 aria-pressed:scale-110 aria-pressed:brightness-100 aria-pressed:shadow-[0_6px_24px_rgba(0,0,0,0.55)] aria-pressed:ring-1 aria-pressed:ring-white/20"
              >
                <TitleImage
                  src={backdropOf(pick)}
                  sizes="96px"
                  maxWidth={300}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
