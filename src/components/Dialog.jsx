"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import TitleImage from "@/components/TitleImage";

/**
 * The pop-up used across the app: artwork, a heading, your content, and a main
 * action beside a way out. Render it to open it.
 *
 * image       artwork for the top, or nothing for the placeholder
 * icon        icon element for the main action
 * onAction    runs on the main action. It does not close the pop-up by itself
 * onClose     runs on the close button, Escape, or a click outside
 */
export default function Dialog({
  image,
  heading,
  icon,
  action,
  onAction,
  closeLabel,
  onClose,
  children,
}) {
  const ref = useRef(null);
  const actionRef = useRef(null);
  const headingId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    actionRef.current.focus();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={headingId}
      onClose={onClose}
      onClick={(event) =>
        event.target === event.currentTarget && event.currentTarget.close()
      }
      className="modal-in m-auto w-[calc(100%-1.5rem)] max-w-[520px] overflow-hidden short:max-w-[760px] short:open:flex rounded-[2rem] bg-panel text-white shadow-2xl ring-1 ring-white/10 backdrop:bg-black/75"
    >
      <div className="relative h-44 sm:h-56 short:h-auto short:w-2/5 short:shrink-0">
        <TitleImage
          src={image}
          sizes="(min-width: 35rem) 520px, 94vw"
          maxWidth={780}
          priority
          className="absolute inset-0 h-full w-full object-cover object-[50%_25%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-panel via-panel/40 to-transparent" />
        <h2
          id={headingId}
          className="absolute inset-x-6 bottom-2 text-4xl font-extrabold leading-none tracking-tight text-shadow-lg sm:inset-x-8 sm:text-5xl short:inset-x-5 short:bottom-5 short:text-4xl"
        >
          {heading}
        </h2>
        <button
          type="button"
          onClick={() => ref.current.close()}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-9 w-9 short:left-4 short:right-auto items-center justify-center rounded-full bg-black/50 backdrop-blur-md transition-colors hover:bg-white/25"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-6 px-5 pb-6 pt-3 sm:px-8 sm:pb-8 short:flex-1 short:space-y-4 short:self-center short:p-5">
        {children}
        <div className="flex rounded-full border border-white/25 p-1">
          <button
            type="button"
            ref={actionRef}
            onClick={onAction}
            className="flex flex-[2] items-center justify-center gap-2 rounded-full bg-white py-3 font-semibold text-black transition-colors hover:bg-white/80"
          >
            {icon}
            {action}
          </button>
          <button
            type="button"
            onClick={() => ref.current.close()}
            className="flex-1 rounded-full py-3 font-semibold transition-colors hover:bg-white/10"
          >
            {closeLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
