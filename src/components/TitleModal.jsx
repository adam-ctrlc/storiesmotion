"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import TitlePanel from "@/components/TitlePanel";

/** A native <dialog>, which gives us focus trapping and Escape for free. */
export default function TitleModal({
  id,
  initial,
  pool,
  onSelect,
  onPlay,
  onClose,
}) {
  const ref = useRef(null);
  const [closing, setClosing] = useState(false);
  const close = () => setClosing(true);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    ref.current.scrollTop = 0;
  }, [id]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="title-heading"
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      data-closing={closing || undefined}
      onClick={(event) =>
        event.target === event.currentTarget && close()
      }
      className="title-modal scrollbar-hide h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-transparent text-white backdrop:bg-black/75 sm:px-6 lg:px-10 short:px-3"
    >
      <div
        onAnimationEnd={(event) =>
          closing &&
          event.target === event.currentTarget &&
          ref.current.close()
        }
        className="modal-in relative mx-auto min-h-dvh mt-10 max-w-[1400px] overflow-hidden rounded-t-[1.75rem] bg-panel shadow-2xl ring-1 ring-white/10 sm:my-6 sm:min-h-0 sm:rounded-[2rem] short:my-3">
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-white/25"
        >
          <X className="h-6 w-6" />
        </button>
        <TitlePanel
          id={id}
          initial={initial}
          pool={pool}
          onSelect={onSelect}
          onPlay={onPlay}
        />
      </div>
    </dialog>
  );
}
