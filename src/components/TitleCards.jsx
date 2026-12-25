"use client";

import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import TitleImage from "@/components/TitleImage";
import { backdropOf, posterOf } from "@/lib/titles";

// Just long enough that sweeping the mouse across a row does not flash previews.
const PREVIEW_DELAY_MS = 80;
const SCROLL_SETTLE_MS = 150;
// Matches the card-width utility in globals.css.
const CARD_SIZES =
  "(min-width: 100rem) 15vw, (min-width: 80rem) 17.6vw, (min-width: 64rem) 21.5vw, (min-width: 40rem) 30vw, 44vw";

// When any row last moved. Cards sliding under a still mouse are not hovers.
let lastRowScroll = -Infinity;

/**
 * Link props shared by every card. The href keeps "open in new tab" working;
 * a plain click opens the pop-up instead, and resting the mouse shows a preview.
 */
function useCardLink(title, onOpen, onPreview) {
  const timer = useRef(null);
  const cancel = () => {
    clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  return {
    href: `/movie/${title.id}`,
    prefetch: false,
    onClick: (event) => {
      cancel();
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      onOpen(title);
    },
    onPointerMove: (event) => {
      if (!onPreview || timer.current || event.pointerType !== "mouse") return;
      // Browsers also send a motionless "move" when content scrolls underneath.
      if (!event.movementX && !event.movementY) return;
      const card = event.currentTarget;
      timer.current = setTimeout(() => {
        timer.current = null;
        if (performance.now() - lastRowScroll > SCROLL_SETTLE_MS)
          onPreview(title, card);
      }, PREVIEW_DELAY_MS);
    },
    onPointerLeave: cancel,
  };
}

// Memoised: opening a title should not redraw every card on the page.
export const TitleCard = memo(function TitleCard({ title, onOpen, onPreview, className = "" }) {
  const link = useCardLink(title, onOpen, onPreview);
  const image = backdropOf(title);
  return (
    <Link
      {...link}
      className={`group/card relative block aspect-video shrink-0 overflow-hidden rounded-2xl bg-raised ${className}`}
    >
      <TitleImage
        src={image}
        sizes={CARD_SIZES}
        maxWidth={500}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out group-hover/card:scale-[1.06]"
      />
      <span className="absolute inset-x-0 bottom-0 flex h-3/5 items-end bg-gradient-to-t from-black/85 to-transparent p-3.5">
        <span className="line-clamp-2 text-sm font-bold leading-tight text-white sm:text-base">
          {title.title}
        </span>
      </span>
    </Link>
  );
});

export const RankedCard = memo(function RankedCard({ title, rank, onOpen, onPreview }) {
  const link = useCardLink(title, onOpen, onPreview);
  const image = posterOf(title);
  return (
    <Link
      {...link}
      aria-label={`Number ${rank}: ${title.title}`}
      className="group/card flex h-(--rank-h) shrink-0 items-end pr-3 [--rank-h:clamp(150px,17vw,280px)]"
    >
      <span aria-hidden="true" className="rank-number">
        {rank}
      </span>
      <span className="relative -ml-[calc(var(--rank-h)*0.06)] block transition-transform duration-300 ease-out group-hover/card:-translate-y-1.5 h-full aspect-[2/3] overflow-hidden rounded-2xl bg-neutral-800">
        <TitleImage
          src={image}
          label={title.title}
          sizes="clamp(100px, 11.4vw, 187px)"
          maxWidth={500}
          className="h-full w-full object-cover"
        />
      </span>
    </Link>
  );
});

export function Row({ title, offscreen = false, children }) {
  const trackRef = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const track = trackRef.current;
    const update = () =>
      setEdges({
        start: track.scrollLeft < 8,
        end: track.scrollLeft + track.clientWidth > track.scrollWidth - 8,
      });
    update();
    const onScroll = () => {
      lastRowScroll = performance.now();
      update();
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(track);
    return () => {
      track.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [children]);

  const page = (direction) =>
    trackRef.current?.scrollBy({
      left: direction * trackRef.current.clientWidth * 0.85,
      behavior: "smooth",
    });

  const arrow =
    "absolute top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-raised/90 text-white opacity-0 shadow-xl ring-1 ring-white/15 transition-[opacity,background-color] duration-150 hover:bg-white hover:text-black focus-visible:opacity-100 group-hover/row:opacity-100 md:flex";

  return (
    <section
      className={
        offscreen
          ? "[contain-intrinsic-size:auto_240px] [content-visibility:auto]"
          : ""
      }
    >
      <h2 className="gutter pb-1 text-lg font-bold tracking-tight text-white sm:text-[1.375rem]">
        {title}
      </h2>
      <div className="group/row relative">
        <div
          ref={trackRef}
          data-row-track
          className="gutter scrollbar-hide flex gap-3 overscroll-x-contain overflow-x-auto overflow-y-hidden py-3"
        >
          {children}
        </div>
        {!edges.start && (
          <button
            type="button"
            onClick={() => page(-1)}
            aria-label={`Scroll ${title} back`}
            className={`${arrow} left-3`}
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}
        {!edges.end && (
          <button
            type="button"
            onClick={() => page(1)}
            aria-label={`Scroll ${title} forward`}
            className={`${arrow} right-3`}
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>
    </section>
  );
}
