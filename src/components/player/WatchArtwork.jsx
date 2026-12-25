"use client";

import { useParams } from "next/navigation";
import TitleImage from "@/components/TitleImage";
import { backdropOf, resizeImage } from "@/lib/titles";

// The title just chosen, so its artwork can stay up while the player loads.
let chosen = null;

export const rememberChosen = (title) => {
  chosen = title;
};

/** Full screen artwork, also while the page of the chosen title still loads. */
export default function WatchArtwork({ title }) {
  const { id } = useParams();
  const known = String(chosen?.id) === id;
  const shown = title || (known && chosen);
  if (!shown) return null;
  const image = backdropOf(shown);
  // The cards have already loaded the small file, so it shows at once.
  const small = known && image && resizeImage(image, 500);
  return (
    <div
      style={{ backgroundImage: small ? `url("${small}")` : undefined }}
      className="absolute inset-0 bg-cover bg-center"
    >
      <TitleImage
        src={image}
        sizes="max(100vw, 178vh)"
        priority
        className="h-full w-full object-cover"
      />
    </div>
  );
}
