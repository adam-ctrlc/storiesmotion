"use client";

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Play } from "lucide-react";
import {
  GenreList,
  MyListButton,
  PlayLink,
  TitleMeta,
  roundButton,
} from "@/components/TitleBits";
import TitleImage from "@/components/TitleImage";
import { backdropOf, languageName } from "@/lib/titles";

const MARGIN = 16;
const HEADER_HEIGHT = 68;
const SWIPE_END_MS = 150;

const isSideways = (event) => Math.abs(event.deltaX) > Math.abs(event.deltaY);

/**
 * Hands a sideways swipe that began on the preview to the row underneath. It
 * listens on the window until the swipe ends, because the preview is gone by then.
 */
function passSwipeTo(track, firstEvent) {
  let timer;
  const forward = (event) => {
    event.preventDefault();
    track.scrollLeft += event.deltaX;
    clearTimeout(timer);
    timer = setTimeout(
      () => window.removeEventListener("wheel", forward),
      SWIPE_END_MS
    );
  };
  window.addEventListener("wheel", forward, { passive: false });
  forward(firstEvent);
}

/**
 * The enlarged card shown while the mouse rests on a title. It is drawn on the
 * page body because rows clip anything taller than themselves. Everything in it
 * is also available in the pop-up, so touch and keyboard users miss nothing.
 */
// `still` is the picture the card already shows, so the preview is never blank.
function PreviewCard({
  id,
  title,
  rect,
  track,
  still,
  closing,
  onOpen,
  onClose,
  onClosed,
}) {
  const close = useCallback(() => onClose(id), [id, onClose]);
  const cardRef = useRef(null);
  const [lift, setLift] = useState(0);

  // Moves the preview up, before it is painted, if its details would end up
  // below the bottom of the window.
  useLayoutEffect(() => {
    const card = cardRef.current;
    const hidden =
      card.offsetTop +
      card.offsetHeight -
      (window.scrollY + window.innerHeight - MARGIN);
    const room = card.offsetTop - (window.scrollY + HEADER_HEIGHT + 8);
    if (hidden > 0) setLift(Math.max(Math.min(hidden, room), 0));
  }, []);

  // React attaches wheel handlers as passive, which cannot take over a swipe.
  useEffect(() => {
    const card = cardRef.current;
    const onWheel = (event) => {
      if (!track || !isSideways(event)) return;
      event.stopPropagation();
      passSwipeTo(track, event);
      close();
    };
    card.addEventListener("wheel", onWheel, { passive: false });
    return () => card.removeEventListener("wheel", onWheel);
  }, [track, close]);

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
    };
  }, [close]);

  const width = Math.min(Math.max(rect.width * 1.45, 340), 400);
  const viewport = document.documentElement.clientWidth;
  const left = Math.min(
    Math.max(rect.left + rect.width / 2 - width / 2, MARGIN),
    viewport - width - MARGIN
  );
  const highest = window.scrollY + HEADER_HEIGHT + 8;
  const top =
    Math.max(
      window.scrollY + rect.top + rect.height / 2 - (width * 9) / 16 / 2 - 40,
      highest
    ) - lift;
  const image = backdropOf(title);

  // Where the card's picture is, seen from this preview's own picture: the
  // animation starts and ends there.
  const artHeight = (width * 9) / 16;
  const from = {
    "--from-x": `${rect.left + rect.width / 2 - (left + width / 2)}px`,
    "--from-y": `${
      window.scrollY + rect.top + rect.height / 2 - (top + artHeight / 2)
    }px`,
    "--from-scale": rect.width / width,
    transformOrigin: `50% ${artHeight / 2}px`,
  };

  return createPortal(
    <div
      ref={cardRef}
      onPointerLeave={close}
      onAnimationEnd={(event) =>
        closing && event.target === event.currentTarget && onClosed(id)
      }
      style={{ left, top, width, ...from }}
      className={`${
        closing ? "preview-out pointer-events-none" : "preview-in"
      } absolute z-40 overflow-hidden rounded-3xl bg-panel text-white shadow-[0_16px_50px_rgba(0,0,0,0.7)] ring-1 ring-white/10`}
    >
      <button
        type="button"
        onClick={() => onOpen(title)}
        aria-label={`More about ${title.title}`}
        style={{ backgroundImage: still && `url("${still}")` }}
        className="relative block aspect-video w-full bg-neutral-800 bg-cover bg-center text-left"
      >
        <TitleImage
          src={image}
          sizes="400px"
          maxWidth={500}
          priority
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span className="absolute inset-x-0 bottom-0 flex h-1/2 items-end bg-gradient-to-t from-panel to-transparent px-4 pb-1">
          <span className="line-clamp-2 text-xl font-extrabold leading-tight tracking-tight">
            {title.title}
          </span>
        </span>
      </button>
      <div className="preview-details space-y-3 p-4 pt-3">
        <div className="flex items-center gap-2">
          <PlayLink
            title={title}
            aria-label={`Play ${title.title}`}
            className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-white text-sm font-semibold text-black transition-colors hover:bg-white/80"
          >
            <Play className="h-4 w-4 fill-current" />
            Play
          </PlayLink>
          <MyListButton title={title} className="h-10 w-10" />
          <button
            type="button"
            onClick={() => onOpen(title)}
            aria-label={`More about ${title.title}`}
            title="More info"
            className={`${roundButton} h-10 w-10`}
          >
            <ChevronDown className="h-5 w-5" />
          </button>
        </div>
        <TitleMeta title={title} className="text-sm text-neutral-300" />
        {title.plot_overview && (
          <p className="line-clamp-3 text-sm leading-snug text-neutral-200">
            {title.plot_overview}
          </p>
        )}
        <GenreList title={title} className="text-xs text-neutral-200" />
        {title.original_language && (
          <p className="text-xs text-neutral-400">
            Original language:{" "}
            <span className="text-neutral-200">
              {languageName(title.original_language)}
            </span>
          </p>
        )}
      </div>
    </div>,
    document.body
  );
}

/**
 * Owns which title is being previewed, so a hover re-renders this alone and not
 * every card on the page. Callers use `ref.current.show(title, card)`.
 */
export default function HoverPreview({ ref, onOpen }) {
  // Usually one preview; briefly two while the last one shrinks away.
  const [previews, setPreviews] = useState([]);
  const lastKey = useRef(0);

  const close = useCallback(
    (key) =>
      setPreviews((all) =>
        all.map((p) => (p.key === key ? { ...p, closing: true } : p))
      ),
    []
  );
  const remove = useCallback(
    (key) => setPreviews((all) => all.filter((p) => p.key !== key)),
    []
  );

  useImperativeHandle(
    ref,
    () => ({
      show: (title, card) => {
        const art = card.querySelector("img");
        const next = {
          key: ++lastKey.current,
          title,
          rect: (art || card).getBoundingClientRect(),
          track: card.closest("[data-row-track]"),
          still: art?.currentSrc,
        };
        setPreviews((all) => [
          ...all.map((p) => ({ ...p, closing: true })),
          next,
        ]);
      },
    }),
    []
  );

  return previews.map(({ key, ...preview }) => (
    <PreviewCard
      key={key}
      id={key}
      {...preview}
      onClose={close}
      onClosed={remove}
      onOpen={(title) => {
        remove(key);
        onOpen(title);
      }}
    />
  ));
}
