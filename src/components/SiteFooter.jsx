import { SITE } from "@/config";

export default function SiteFooter() {
  return (
    <footer className="gutter space-y-1 pb-28 pt-16 wide:pb-12 text-xs leading-relaxed text-neutral-400">
      <p>
        {SITE.name} is a demo. It does not stream films or shows, and it is not
        affiliated with any streaming service.
      </p>
      <p>
        Streaming data powered by{" "}
        <a
          href="https://www.watchmode.com"
          className="underline underline-offset-2 hover:text-white"
        >
          Watchmode
        </a>
        .
      </p>
    </footer>
  );
}
