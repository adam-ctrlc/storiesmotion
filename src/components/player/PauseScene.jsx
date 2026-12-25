import { Check, Pause, Play, RotateCcw } from "lucide-react";
import { MyListButton, TitleMeta } from "@/components/TitleBits";
import { formatRuntime } from "@/lib/titles";

const minutes = (seconds) => formatRuntime(Math.ceil(seconds / 60)) || "0m";

const clockTime = (secondsFromNow) =>
  new Date(Date.now() + secondsFromNow * 1000).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });

/** What is playing, how far in the viewer is, and the way back. */
export default function PauseScene({
  movie,
  visible,
  position,
  duration,
  speed,
  onResume,
  onRestart,
}) {
  const finished = duration > 0 && position >= duration;
  const left = duration - position;
  const Icon = finished ? Check : Pause;

  return (
    <div
      inert={!visible}
      data-visible={visible}
      className="pause-scene pointer-events-none absolute inset-0"
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent wide:bg-gradient-to-r wide:from-black/85 wide:via-black/45 wide:via-45%" />
      <div className="absolute inset-x-0 bottom-0 hidden h-1/2 bg-gradient-to-t from-black/70 to-transparent wide:block" />

      <div className="pause-details absolute inset-x-0 bottom-32 space-y-4 px-4 sm:px-12 wide:bottom-40 wide:max-w-[42rem] short:bottom-32 short:space-y-3 short:pl-20">
        <p className="flex w-fit items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-medium backdrop-blur-md short:hidden">
          <Icon aria-hidden="true" className="h-3.5 w-3.5" />
          {finished ? "Finished" : "Paused"}
        </p>
        <h1 className="text-balance text-4xl font-extrabold leading-none tracking-tight text-shadow-lg sm:text-5xl lg:text-6xl short:line-clamp-1 short:pb-1 short:text-3xl">
          {movie.title}
        </h1>
        <TitleMeta title={movie} className="text-sm text-neutral-200" />
        <p className="line-clamp-3 max-w-xl leading-relaxed text-neutral-100 text-shadow short:hidden">
          {movie.plot_overview}
        </p>

        <div className="max-w-sm space-y-2">
          <div className="h-1 overflow-hidden rounded-full bg-white/25">
            <div
              style={{ width: `${(position / duration) * 100}%` }}
              className="h-full rounded-full bg-brand"
            />
          </div>
          {!finished && (
            <p className="flex justify-between text-sm tabular-nums text-neutral-300">
              <span>{minutes(left)} left</span>
              {/* Depends on the viewer's clock, so the server must not draw it. */}
              {visible && <span>Ends at {clockTime(left / speed)}</span>}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5 pt-1 *:pointer-events-auto">
          <button
            type="button"
            onClick={onResume}
            className="flex h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-black transition-colors hover:bg-white/80"
          >
            <Play className="h-5 w-5 fill-current" />
            {finished ? "Watch Again" : "Resume"}
          </button>
          {!finished && (
            <button
              type="button"
              onClick={onRestart}
              className="flex h-12 items-center gap-2 rounded-full bg-white/15 px-5 font-semibold ring-1 ring-inset ring-white/15 backdrop-blur-md transition-colors hover:bg-white/25"
            >
              <RotateCcw className="h-5 w-5" />
              Start Over
            </button>
          )}
          <MyListButton title={movie} className="h-12 w-12" />
        </div>
      </div>
    </div>
  );
}
