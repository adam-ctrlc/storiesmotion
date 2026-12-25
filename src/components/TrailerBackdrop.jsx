"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import TitleImage from "@/components/TitleImage";
import { backdropOf, youtubeId } from "@/lib/titles";

const YOUTUBE = "https://www.youtube-nocookie.com";
const START_DELAY_MS = 1500;
// YouTube flashes its own controls when playback starts; reveal after they fade.
const REVEAL_DELAY_MS = 3200;

/**
 * Still artwork that fades into a muted trailer. The video is only revealed
 * once YouTube reports that it is playing, so a blocked or removed trailer
 * simply leaves the artwork in place.
 */
export default function TrailerBackdrop({
  title,
  active = true,
  minWidth = 0,
  // Less than the full width on phones, where the largest file is not sharper
  // to the eye but takes twice as long.
  sizes = "100vw",
  skipMedia,
  imageClassName = "",
  buttonClassName = "",
}) {
  const videoId = youtubeId(title.trailer);
  const image = backdropOf(title);
  const frameRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [muted, setMuted] = useState(true);

  const send = (message) =>
    frameRef.current?.contentWindow?.postMessage(
      JSON.stringify(message),
      YOUTUBE
    );

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = window.matchMedia(`(min-width: ${minWidth}px)`).matches;
    if (!videoId || !active || calm || !wide) return;

    const start = setTimeout(() => setMounted(true), START_DELAY_MS);
    return () => {
      clearTimeout(start);
      setMounted(false);
      setVisible(false);
      setMuted(true);
    };
  }, [videoId, active, minWidth]);

  useEffect(() => {
    if (!mounted) return;
    let reveal;

    const onMessage = (event) => {
      if (
        event.origin !== YOUTUBE ||
        event.source !== frameRef.current?.contentWindow
      )
        return;
      let data;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      const state =
        data.event === "onStateChange" ? data.info : data.info?.playerState;
      if (state === 1 && !reveal) {
        reveal = setTimeout(() => setVisible(true), REVEAL_DELAY_MS);
      } else if (state === 0) {
        clearTimeout(reveal);
        setMounted(false);
        setVisible(false);
      }
    };

    window.addEventListener("message", onMessage);
    return () => {
      clearTimeout(reveal);
      window.removeEventListener("message", onMessage);
    };
  }, [mounted]);

  const toggleMute = () => {
    send({ event: "command", func: muted ? "unMute" : "mute", args: [] });
    setMuted(!muted);
  };

  return (
    <>
      <div className="absolute inset-0 overflow-hidden bg-neutral-900 [container-type:size]">
        {mounted && (
          <iframe
            ref={frameRef}
            src={`${YOUTUBE}/embed/${videoId}?autoplay=1&mute=1&controls=0&rel=0&playsinline=1&disablekb=1&iv_load_policy=3&enablejsapi=1&origin=${encodeURIComponent(
              window.location.origin
            )}`}
            title={`${title.title} trailer`}
            allow="autoplay; encrypted-media"
            tabIndex={-1}
            aria-hidden="true"
            onLoad={() => send({ event: "listening", id: 1, channel: "widget" })}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[max(100cqh,56.25cqw)] w-[max(100cqw,177.78cqh)] -translate-x-1/2 -translate-y-1/2 scale-[1.35]"
          />
        )}
        <TitleImage
          src={image}
          sizes={sizes}
          skipMedia={skipMedia}
          priority
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            visible ? "opacity-0" : "opacity-100"
          } ${imageClassName}`}
        />
      </div>

      {visible && (
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Unmute trailer" : "Mute trailer"}
          className={`absolute z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-black/40 text-white transition-colors hover:bg-white/10 ${buttonClassName}`}
        >
          {muted ? (
            <VolumeX className="h-5 w-5" />
          ) : (
            <Volume2 className="h-5 w-5" />
          )}
        </button>
      )}
    </>
  );
}
