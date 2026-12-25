import { Play } from "lucide-react";
import Dialog from "@/components/Dialog";
import { STREAMING_SERVICES } from "@/config";
import { SAMPLE_FILM } from "@/lib/sample-film";

/** Says that this is a demo, before the first title plays. */
export default function DemoDialog({ image, onContinue, onCancel }) {
  return (
    <Dialog
      image={image}
      heading="Demo Only"
      icon={<Play className="h-5 w-5 fill-current" />}
      action="Continue Demo"
      onAction={onContinue}
      closeLabel="Cancel"
      onClose={onCancel}
    >
      <p className="leading-relaxed text-neutral-200">
        This is a portfolio project for demonstration purposes only. Every title
        plays the same free sample film,{" "}
        <a
          href={SAMPLE_FILM.url}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-white"
        >
          {SAMPLE_FILM.title}
        </a>{" "}
        by the {SAMPLE_FILM.author} (CC BY 3.0).
      </p>

      <div>
        <h3 className="pb-3 font-semibold">Please watch legally on</h3>
        <ul className="grid grid-cols-3 gap-2">
          {STREAMING_SERVICES.map((service) => (
            <li
              key={service.name}
              className="flex h-20 items-center justify-center rounded-2xl bg-raised px-3 sm:h-24 sm:px-5 short:h-16 short:px-3"
            >
              <img
                src={service.logo}
                alt={service.name}
                className="max-h-10 w-full object-contain sm:max-h-12"
              />
            </li>
          ))}
        </ul>
      </div>
    </Dialog>
  );
}
