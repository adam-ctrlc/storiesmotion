"use client";

import { Check, Sun } from "lucide-react";
import TitleImage from "@/components/TitleImage";
import { CAPTION_TRACKS } from "@/lib/sample-film";
import { backdropOf } from "@/lib/titles";

export const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];

export const CAPTION_SIZES = [
  { id: "small", label: "Small", className: "text-base sm:text-xl" },
  { id: "medium", label: "Medium", className: "text-lg sm:text-3xl" },
  { id: "large", label: "Large", className: "text-2xl sm:text-5xl" },
];

/** Icon buttons in the bar. Phones have no tooltips, so there they get a name. */
export const barButton =
  "flex flex-col items-center gap-1 rounded-lg text-white transition-transform duration-150 hover:scale-110 motion-reduce:transition-none";
export const barLabel = "text-[10px] font-medium leading-none wide:hidden";

const PICTURE_FITS = [
  { id: "cover", label: "Fill" },
  { id: "contain", label: "Original" },
];

const SLEEP_TIMES = [
  { id: 0, label: "Off" },
  { id: 15, label: "15m" },
  { id: 30, label: "30m" },
  { id: 60, label: "1h" },
];

const SHORTCUTS = [
  ["Space", "Play or pause"],
  ["← →", "Skip 10 seconds"],
  ["↑ ↓", "Volume"],
  ["M", "Mute"],
  ["N", "Next title"],
  ["C", "Subtitles on or off"],
  ["F", "Fullscreen"],
];

/** A control bar button with a panel that opens above it. */
export function PlayerMenu({
  label,
  text,
  icon: Icon,
  open,
  active = false,
  onToggle,
  className = "",
  children,
}) {
  return (
    <div className={className}>
      <button
        type="button"
        onClick={onToggle}
        aria-label={label}
        aria-expanded={open}
        title={label}
        className={barButton}
      >
        <span className="relative">
          <Icon className="h-7 w-7" strokeWidth={1.75} />
          {active && (
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-brand" />
          )}
        </span>
        <span className={barLabel}>{text}</span>
      </button>
      {open && (
        <div
          role="group"
          aria-label={label}
          className="menu-in scrollbar-hide absolute inset-x-0 bottom-full z-20 mb-3 max-h-[calc(100dvh-9rem)] short:max-h-[calc(100dvh-8rem)] overflow-y-auto rounded-[1.75rem] bg-panel text-white shadow-2xl ring-1 ring-white/10 wide:left-auto wide:w-max"
        >
          {children}
        </div>
      )}
    </div>
  );
}

export function SpeedPanel({ speed, onChange }) {
  return (
    <fieldset className="p-6 wide:w-[460px]">
      <legend className="float-left pb-7 text-xl font-bold">
        Playback Speed
      </legend>
      <div className="relative clear-both flex justify-between">
        <span className="absolute inset-x-6 top-[11px] h-0.5 bg-neutral-500" />
        {SPEEDS.map((value) => (
          <label
            key={value}
            className="relative flex w-12 cursor-pointer flex-col items-center gap-3 text-sm text-neutral-300 has-checked:font-bold has-checked:text-white"
          >
            <input
              type="radio"
              name="speed"
              checked={speed === value}
              onChange={() => onChange(value)}
              className="peer sr-only"
            />
            <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-transparent peer-checked:border-white peer-checked:bg-panel peer-focus-visible:border-white">
              <span className="h-3 w-3 rounded-full bg-white" />
            </span>
            {value === 1 ? "1x" : `${value}x`}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function OptionList({ title, name, options, value, onChange }) {
  return (
    <fieldset className="min-w-0 flex-1 px-2.5 wide:w-56 wide:flex-none">
      <legend className="px-2.5 pb-2 pt-5 text-lg font-bold short:pb-1 short:pt-3">{title}</legend>
      {options.map((option) => (
        <label
          key={option.id}
          className="flex cursor-pointer items-center gap-3 rounded-full px-2.5 py-2 short:py-1 text-neutral-300 hover:bg-white/10 hover:text-white has-checked:font-semibold has-checked:text-white has-focus-visible:bg-white/10"
        >
          <input
            type="radio"
            name={name}
            checked={value === option.id}
            onChange={() => onChange(option.id)}
            className="peer sr-only"
          />
          <Check className="invisible h-5 w-5 shrink-0 peer-checked:visible" />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

function PillOptions({ label, name, options, value, onChange }) {
  return (
    <fieldset className="flex items-center gap-1">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden="true" className="mr-auto pr-4 text-sm text-neutral-300">
        {label}
      </span>
      {options.map((option) => (
        <label
          key={option.id}
          className="cursor-pointer rounded-full px-3.5 py-1.5 text-sm text-neutral-300 transition-colors hover:text-white has-checked:bg-white/20 has-checked:font-semibold has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-white"
        >
          <input
            type="radio"
            name={name}
            checked={value === option.id}
            onChange={() => onChange(option.id)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

export function SettingsPanel({
  brightness,
  onBrightness,
  fit,
  onFit,
  sleep,
  onSleep,
}) {
  return (
    <div className="space-y-5 p-6 wide:w-[420px]">
      <h2 className="text-xl font-bold">Settings</h2>
      <label className="flex items-center gap-4 text-sm text-neutral-300">
        <Sun aria-hidden="true" className="h-5 w-5 shrink-0 text-white" />
        Brightness
        <input
          type="range"
          min="40"
          max="140"
          step="5"
          value={brightness}
          onChange={(event) => onBrightness(Number(event.target.value))}
          aria-valuetext={`${brightness}%`}
          style={{ "--progress": `${brightness - 40}%` }}
          className="player-seek min-w-0 flex-1"
        />
        <span className="w-10 text-right tabular-nums text-white">
          {brightness}%
        </span>
      </label>
      {/* Upright phones always show the whole film. */}
      <div className="max-md:portrait:hidden">
        <PillOptions
          label="Picture"
          name="fit"
          options={PICTURE_FITS}
          value={fit}
          onChange={onFit}
        />
      </div>
      <PillOptions
        label="Sleep timer"
        name="sleep"
        options={SLEEP_TIMES}
        value={sleep}
        onChange={onSleep}
      />
    </div>
  );
}

/** Similar titles that start playing when chosen. The first is the next one. */
export function TitlesPanel({ titles, onWatch }) {
  return (
    <div className="p-5 wide:w-[600px]">
      <h2 className="pb-4 text-xl font-bold">More to Watch</h2>
      <ul className="grid grid-cols-2 gap-3 wide:grid-cols-3">
        {titles.map((title, i) => (
          <li key={title.id}>
            <button
              type="button"
              onClick={() => onWatch(title)}
              aria-label={`Watch ${title.title}`}
              className="group/card relative block aspect-video w-full overflow-hidden rounded-2xl bg-raised text-left"
            >
              <TitleImage
                src={backdropOf(title)}
                sizes="(min-width: 48rem) 180px, 44vw"
                maxWidth={500}
                className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover/card:scale-[1.06]"
              />
              <span className="absolute inset-0 flex items-end bg-gradient-to-t from-black/85 to-transparent p-3">
                <span className="line-clamp-2 text-sm font-bold leading-tight">
                  {title.title}
                </span>
              </span>
              {i === 0 && (
                <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium backdrop-blur-md">
                  Up next
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SubtitlesPanel({ audio, track, onTrack, size, onSize }) {
  return (
    <div>
      <div className="flex divide-x divide-white/15 pb-3">
        <OptionList
          title="Audio"
          name="audio"
          options={[{ id: "original", label: `${audio} [Original]` }]}
          value="original"
          onChange={() => {}}
        />
        <OptionList
          title="Subtitles"
          name="subtitles"
          options={CAPTION_TRACKS}
          value={track}
          onChange={onTrack}
        />
      </div>
      <div className="border-t border-white/15 px-5 py-4 short:py-2">
        <PillOptions
          label="Text size"
          name="caption-size"
          options={CAPTION_SIZES}
          value={size}
          onChange={onSize}
        />
      </div>
    </div>
  );
}

export function ShortcutsPanel() {
  return (
    <div className="w-80 p-6">
      <h2 className="pb-4 text-xl font-bold">Keyboard Shortcuts</h2>
      <dl className="space-y-2.5">
        {SHORTCUTS.map(([key, action]) => (
          <div key={key} className="flex items-center justify-between text-sm">
            <dt className="order-2">
              <kbd className="rounded-lg bg-raised px-2.5 py-1 font-sans font-semibold">
                {key}
              </kbd>
            </dt>
            <dd className="text-neutral-200">{action}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
