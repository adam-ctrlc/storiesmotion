"use client";

import { useState } from "react";
import { Clapperboard } from "lucide-react";
import { resizeImage } from "@/lib/titles";

const WIDTHS = [300, 500, 780, 1280];
const BLANK =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/** Stands in for artwork that is missing or did not load. */
function Placeholder({ label, className = "" }) {
  return (
    <div className={`overflow-hidden bg-raised ${className}`}>
      <div className="flex h-3/4 flex-col items-center justify-center gap-[6%] text-white/30">
        <Clapperboard
          aria-hidden="true"
          strokeWidth={1.25}
          className="h-2/5 max-h-28 w-auto"
        />
        {label && (
          <span className="line-clamp-3 px-3 text-center text-sm font-bold leading-tight text-white/80">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Artwork in the smallest file that still looks sharp at its displayed size.
 *
 * sizes      how wide the image is drawn, as in the HTML sizes attribute
 * maxWidth   largest file to use, where more detail would not be noticed
 * priority   load right away, for the main image of a page
 * skipMedia  media query under which nothing is downloaded, for artwork that
 *            only one of the phone and desktop layouts shows
 * label      title to print on the placeholder, where the card has no text
 */
export default function TitleImage({
  src,
  sizes,
  maxWidth = 1280,
  priority = false,
  skipMedia,
  label,
  className,
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || failedSrc === src)
    return <Placeholder label={label} className={className} />;

  const resizable = resizeImage(src, WIDTHS[0]) !== src;
  const image = (
    <img
      // An image that failed before React started has already sent its event.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailedSrc(src);
      }}
      onError={() => setFailedSrc(src)}
      alt=""
      loading={priority ? undefined : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      sizes={resizable ? sizes : undefined}
      srcSet={
        resizable
          ? WIDTHS.filter((w) => w <= maxWidth)
              .map((w) => `${resizeImage(src, w)} ${w}w`).join(", ")
          : undefined
      }
      src={src}
      className={className}
    />
  );
  if (!skipMedia) return image;
  return (
    <picture>
      <source media={skipMedia} srcSet={BLANK} />
      {image}
    </picture>
  );
}
