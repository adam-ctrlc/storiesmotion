"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Captions,
  GalleryVerticalEnd,
  Gauge,
  Keyboard,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import Dialog from "@/components/Dialog";
import { MyListButton } from "@/components/TitleBits";
import DemoDialog from "@/components/player/DemoDialog";
import WatchArtwork, { rememberChosen } from "@/components/player/WatchArtwork";
import PauseScene from "@/components/player/PauseScene";
import {
  barButton,
  barLabel,
  CAPTION_SIZES,
  PlayerMenu,
  SettingsPanel,
  ShortcutsPanel,
  SpeedPanel,
  SubtitlesPanel,
  TitlesPanel,
} from "@/components/player/PlayerMenus";
import { CAPTION_TRACKS, SAMPLE_FILM } from "@/lib/sample-film";
import { backdropOf, similarTitles } from "@/lib/titles";

const IDLE_MS = 3000;

const clamp = (value, max) => Math.min(max, Math.max(0, value));

function formatClock(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total / 60) % 60);
  const s = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

const control =
  "text-white transition-transform duration-150 hover:scale-110 motion-reduce:transition-none";

function SkipButton({ seconds, onSkip, className = "" }) {
  const Icon = seconds < 0 ? RotateCcw : RotateCw;
  return (
    <button
      type="button"
      onClick={() => onSkip(seconds)}
      aria-label={`${seconds < 0 ? "Rewind" : "Forward"} 10 seconds`}
      className={`relative rounded-full ${control} ${className}`}
    >
      <Icon className="h-9 w-9 wide:h-8 wide:w-8" strokeWidth={1.75} />
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold wide:text-[10px]">
        10
      </span>
    </button>
  );
}

function SeekBar({ position, duration, onSeek }) {
  const [hover, setHover] = useState(null);
  const percent = duration ? (position / duration) * 100 : 0;

  const track = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = clamp((event.clientX - box.left) / box.width, 1);
    setHover({ ratio, seconds: ratio * duration });
  };

  return (
    <div className="relative flex min-w-0 flex-1">
      {hover && duration > 0 && (
        <span
          style={{ left: `${hover.ratio * 100}%` }}
          className="pointer-events-none absolute bottom-full mb-1 -translate-x-1/2 rounded-full bg-raised px-3 py-1 text-sm font-semibold tabular-nums"
        >
          {formatClock(hover.seconds)}
        </span>
      )}
      <input
        type="range"
        min="0"
        max={duration}
        step="1"
        value={position}
        onChange={(event) => onSeek(Number(event.target.value))}
        onPointerMove={track}
        onPointerLeave={() => setHover(null)}
        aria-label="Seek"
        aria-valuetext={`${formatClock(position)} of ${formatClock(duration)}`}
        style={{ "--progress": `${percent}%` }}
        className="player-seek w-full"
      />
    </div>
  );
}

/**
 * A working set of Netflix-style controls over still artwork. Nothing is
 * streamed: a timer moves the position so speed, seeking and captions respond.
 */
// The demo notice is shown once per browser, then titles start by themselves.
const NOTICE_KEY = "sample-film-notice-seen";

function noticeSeen() {
  try {
    return Boolean(localStorage.getItem(NOTICE_KEY));
  } catch {
    return false;
  }
}

function rememberNotice() {
  try {
    localStorage.setItem(NOTICE_KEY, "1");
  } catch {
    // Storage is blocked, so the notice shows again next time.
  }
}

export default function Player({ movie, pool }) {
  const router = useRouter();
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const idleTimer = useRef(null);

  const [started, setStarted] = useState(false);
  const [askDemo, setAskDemo] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasPicture, setHasPicture] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(80);
  const [muted, setMuted] = useState(false);
  const [track, setTrack] = useState("en");
  const [line, setLine] = useState("");
  const [captionSize, setCaptionSize] = useState("medium");
  const [brightness, setBrightness] = useState(100);
  const [fit, setFit] = useState("cover");
  const [sleep, setSleep] = useState(0);
  const [menu, setMenu] = useState(null);
  const [idle, setIdle] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [flash, setFlash] = useState(null);

  const image = backdropOf(movie);
  const upcoming = useMemo(() => similarTitles(movie, pool, 6), [movie, pool]);
  const silent = muted || volume === 0;
  const VolumeIcon = silent ? VolumeX : volume < 50 ? Volume1 : Volume2;

  // Pausing opens the pause scene. An open menu hides it, so subtitle changes
  // can be seen.
  const showControls = !idle || Boolean(menu);
  const paused = started && !playing;
  const showPauseScene = paused && !menu && hasPicture && !failed;
  const caption = showPauseScene ? "" : line;

  useEffect(() => {
    const video = videoRef.current;
    video.volume = volume / 100;
    video.muted = muted;
  }, [volume, muted]);

  useEffect(() => {
    videoRef.current.playbackRate = speed;
  }, [speed]);

  // The browser times the subtitles. We draw them, so the text size can change.
  useEffect(() => {
    const cues = [...videoRef.current.textTracks].find(
      (t) => t.language === track
    );
    if (!cues) return;
    const show = () =>
      setLine(
        [...(cues.activeCues || [])]
          .map((cue) => cue.getCueAsHTML().textContent)
          .join("\n")
      );
    cues.mode = "hidden";
    cues.addEventListener("cuechange", show);
    show();
    return () => {
      cues.removeEventListener("cuechange", show);
      cues.mode = "disabled";
      setLine("");
    };
  }, [track]);

  const play = useCallback(() => {
    const video = videoRef.current;
    video.play().catch((error) => {
      if (error.name === "NotSupportedError") return setFailed(true);
      // Browsers block sound on a page opened directly, so start without it.
      if (error.name !== "NotAllowedError" || video.muted) return;
      setMuted(true);
      video.muted = true;
      video.play().catch(() => {});
    });
  }, []);

  const start = useCallback(() => {
    setStarted(true);
    play();
  }, [play]);

  useEffect(() => {
    // The video may have loaded, or failed, before React was listening.
    const video = videoRef.current;
    setDuration(video.duration || 0);
    if (video.error) setFailed(true);
    if (noticeSeen()) start();
    else setAskDemo(true);
  }, [start]);

  useEffect(() => {
    if (!sleep) return;
    const timer = setTimeout(() => {
      videoRef.current.pause();
      setSleep(0);
    }, sleep * 60_000);
    return () => clearTimeout(timer);
  }, [sleep]);

  const wake = useCallback(() => {
    setIdle(false);
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setIdle(true), IDLE_MS);
  }, []);

  useEffect(() => {
    if (!started) return;
    wake();
    const onPointer = (event) => event.pointerType === "mouse" && wake();
    window.addEventListener("pointermove", onPointer);
    window.addEventListener("keydown", wake);
    return () => {
      clearTimeout(idleTimer.current);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("keydown", wake);
    };
  }, [started, wake]);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const togglePlay = () => {
    if (playing) videoRef.current.pause();
    else play();
    setFlash({ id: Date.now(), Icon: playing ? Pause : Play });
    wake();
  };

  const seek = (seconds) => {
    const next = clamp(seconds, duration);
    videoRef.current.currentTime = next;
    setPosition(next);
  };

  const skip = (seconds) => {
    seek(videoRef.current.currentTime + seconds);
    wake();
  };

  const retry = () => {
    setFailed(false);
    videoRef.current.load();
    videoRef.current.playbackRate = speed;
    play();
  };

  const changeVolume = (next) => {
    setVolume(clamp(next, 100));
    setMuted(false);
  };

  const toggleMute = () => {
    if (volume === 0) changeVolume(50);
    else setMuted(!muted);
  };

  const toggleFullscreen = async () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    // iPhones can only fill the screen with the video itself.
    if (!document.fullscreenEnabled)
      return videoRef.current.webkitEnterFullscreen?.();
    try {
      await containerRef.current.requestFullscreen();
      // Turns phones sideways, where the browser allows it. Leaving fullscreen
      // turns them back.
      await window.screen.orientation?.lock?.("landscape");
    } catch {
      // Computers cannot turn their screen, and stay fullscreen as they are.
    }
  };

  // A link opened in a new tab has no page to go back to.
  const goBack = () => {
    if (window.navigation?.canGoBack ?? window.history.length > 1) router.back();
    else router.replace("/");
  };

  // Replaces the page, so Back still returns to where the viewer came from.
  const watch = (title) => {
    if (!title) return;
    rememberChosen(title);
    router.replace(`/movie/${title.id}/watch`);
  };

  const toggleMenu = (name) => setMenu(menu === name ? null : name);

  const pressPicture = (event) => {
    if (menu) setMenu(null);
    // A tap on a touch screen shows or hides the controls instead of pausing.
    else if (started && event.nativeEvent.pointerType === "touch") {
      if (idle) wake();
      else setIdle(true);
    } else togglePlay();
  };

  const onKey = (event) => {
    if (askDemo || failed || event.metaKey || event.ctrlKey || event.altKey) return;
    const { tagName } = event.target;
    const actions = {
      k: togglePlay,
      m: toggleMute,
      f: toggleFullscreen,
      n: () => watch(upcoming[0]),
      c: () => setTrack(track === "off" ? "en" : "off"),
      escape: () => setMenu(null),
    };
    // Sliders and option lists use the arrow keys; buttons use Space.
    if (tagName !== "INPUT") {
      actions.arrowleft = () => skip(-10);
      actions.arrowright = () => skip(10);
      actions.arrowup = () => changeVolume(volume + 10);
      actions.arrowdown = () => changeVolume(volume - 10);
      if (tagName !== "BUTTON") actions[" "] = togglePlay;
    }
    const action = actions[event.key.toLowerCase()];
    if (!action) return;
    event.preventDefault();
    action();
  };
  const onKeyRef = useRef(onKey);
  useEffect(() => {
    onKeyRef.current = onKey;
  });
  useEffect(() => {
    const listener = (event) => onKeyRef.current(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const showsFilm = hasPicture && position >= SAMPLE_FILM.pictureStart;
  const PlayIcon = playing ? Pause : Play;
  const playLabel = playing ? "Pause" : "Play";
  const captionClass = CAPTION_SIZES.find((s) => s.id === captionSize).className;

  return (
    <div
      ref={containerRef}
      className={`relative h-dvh w-full select-none overflow-hidden bg-black text-white ${
        showControls ? "" : "cursor-none"
      }`}
    >
      <div
        style={{ filter: brightness === 100 ? undefined : `brightness(${brightness}%)` }}
        className={`absolute inset-0 transition-transform ease-out motion-reduce:transition-none ${
          playing ? "duration-700" : "scale-[1.05] duration-[12s]"
        }`}
      >
        <WatchArtwork title={movie} />
        {/* Upright phones show the whole film, with its artwork blurred around it. */}
        <div
          className={`absolute inset-0 hidden bg-black/50 backdrop-blur-2xl transition-opacity duration-700 max-md:portrait:block ${
            showsFilm ? "" : "opacity-0"
          }`}
        />
        <video
          ref={videoRef}
          src={SAMPLE_FILM.src}
          playsInline
          preload="auto"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(event) => setPosition(event.target.currentTime)}
          onDurationChange={(event) => setDuration(event.target.duration || 0)}
          // React also reports errors of the subtitle files inside.
          onError={(event) =>
            event.target === event.currentTarget && setFailed(true)
          }
          onWaiting={() => setWaiting(true)}
          onPlaying={() => {
            setWaiting(false);
            setHasPicture(true);
          }}
          onCanPlay={() => setWaiting(false)}
          className={`absolute inset-0 h-full w-full bg-black transition-opacity duration-700 max-md:portrait:bg-transparent max-md:portrait:object-contain ${
            fit === "cover" ? "object-cover" : "object-contain"
          } ${showsFilm ? "" : "opacity-0"}`}
        >
          {CAPTION_TRACKS.filter((t) => t.src).map((t) => (
            <track
              key={t.id}
              kind="subtitles"
              src={t.src}
              srcLang={t.id}
              label={t.label}
            />
          ))}
        </video>
      </div>

      {/* The whole picture is a play and pause target; the buttons below are the
          accessible equivalent. */}
      <div aria-hidden="true" onClick={pressPicture} className="absolute inset-0" />

      {caption && (
        <p
          lang={track}
          className={`caption-text pointer-events-none whitespace-pre-line absolute left-6 text-center font-semibold leading-snug transition-[bottom] duration-200 ${captionClass} ${
            showControls ? "bottom-44 short:bottom-32" : "bottom-14 short:bottom-8"
          } ${menu ? "right-6 hidden wide:block wide:right-[52%]" : "right-6"}`}
        >
          {caption}
        </p>
      )}

      {started && !failed && (waiting || !hasPicture) && (
        <span
          role="status"
          aria-label="Loading video"
          className="late-spinner pointer-events-none absolute left-1/2 top-[30%] wide:top-1/2 -ml-8 -mt-8 h-16 w-16 rounded-full border-4 border-white/25 border-t-white"
        />
      )}

      {flash && (
        <span
          key={flash.id}
          aria-hidden="true"
          onAnimationEnd={() => setFlash(null)}
          className="player-flash pointer-events-none absolute left-1/2 top-1/2 hidden h-24 w-24 items-center justify-center rounded-full bg-black/60 wide:flex"
        >
          <flash.Icon className="h-11 w-11 fill-white" />
        </span>
      )}

      <PauseScene
        movie={movie}
        visible={showPauseScene}
        position={position}
        duration={duration}
        speed={speed}
        onResume={togglePlay}
        onRestart={() => {
          seek(0);
          togglePlay();
        }}
      />

      <div
        className={`pointer-events-none absolute inset-0 flex flex-col justify-between transition-opacity duration-200 ${
          showControls ? "" : "invisible opacity-0 [transition:opacity_200ms,visibility_0s_200ms]"
        }`}
      >
        <div className="bg-gradient-to-b from-black/70 to-transparent p-3 pb-10 sm:p-8 sm:pb-14 short:p-4 short:pb-10">
          <button
            type="button"
            onClick={goBack}
            aria-label="Go back"
            className={`pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full bg-black/30 ring-1 ring-white/10 backdrop-blur-md ${control}`}
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
        </div>

        {(playing || menu) && (
          <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-center gap-14 *:pointer-events-auto wide:hidden">
            <SkipButton seconds={-10} onSkip={skip} />
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playLabel}
              className={control}
            >
              <PlayIcon className="h-16 w-16 fill-current" />
            </button>
            <SkipButton seconds={10} onSkip={skip} />
          </div>
        )}

        {started && (
          <div className="pointer-events-auto relative mx-2 mb-2 space-y-2 rounded-full bg-black/30 px-7 pb-4 pt-3 ring-1 ring-white/10 backdrop-blur-md sm:mx-6 sm:mb-6 sm:px-11 wide:space-y-3 wide:pb-5 wide:pt-4 short:mx-3 short:mb-3 short:space-y-1.5 short:px-9 short:pb-3 short:pt-3">
            <div className="flex items-center gap-4 text-base font-semibold leading-none tabular-nums">
              <span>{formatClock(position)}</span>
              <SeekBar
                position={position}
                duration={duration}
                onSeek={seek}
              />
              <span>-{formatClock(duration - position)}</span>
            </div>

            <div className="flex items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playLabel}
                  className={`hidden rounded-lg wide:block ${control}`}
                >
                  <PlayIcon className="h-9 w-9 fill-current" />
                </button>
                <SkipButton
                  seconds={-10}
                  onSkip={skip}
                  className="hidden wide:block"
                />
                <SkipButton
                  seconds={10}
                  onSkip={skip}
                  className="hidden wide:block"
                />
                {upcoming.length > 0 && (
                  <button
                    type="button"
                    onClick={() => watch(upcoming[0])}
                    aria-label={`Next: ${upcoming[0].title}`}
                    title={`Next: ${upcoming[0].title}`}
                    className={`hidden rounded-lg wide:block ${control}`}
                  >
                    <SkipForward className="h-7 w-7 fill-current" />
                  </button>
                )}
                <div className="group/volume flex items-center">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={silent ? "Unmute" : "Mute"}
                    className={barButton}
                  >
                    <VolumeIcon className="h-7 w-7" strokeWidth={1.75} />
                    <span className={barLabel}>Sound</span>
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={muted ? 0 : volume}
                    onChange={(event) =>
                      changeVolume(Number(event.target.value))
                    }
                    aria-label="Volume"
                    style={{ "--progress": `${muted ? 0 : volume}%` }}
                    className="player-seek hidden w-0 opacity-0 transition-[width,opacity,margin] duration-150 focus-visible:ml-3 focus-visible:w-20 focus-visible:opacity-100 group-hover/volume:ml-3 group-hover/volume:w-20 group-hover/volume:opacity-100 wide:block"
                  />
                </div>
              </div>

              <div className="hidden max-w-[24vw] text-center lg:block">
                <p className="truncate font-semibold leading-tight">
                  {movie.title}
                </p>
                <p className="truncate pt-0.5 text-xs text-neutral-200">
                  Sample film: {SAMPLE_FILM.title} by {SAMPLE_FILM.author}
                </p>
              </div>

              <div className="contents wide:flex wide:items-center gap-4 md:gap-5 lg:gap-6 lg:justify-self-end">
                <MyListButton title={movie} className="hidden h-9 w-9 wide:flex" />
                {upcoming.length > 0 && (
                  <PlayerMenu
                    label="More to watch"
                    text="Titles"
                    icon={GalleryVerticalEnd}
                    open={menu === "titles"}
                    onToggle={() => toggleMenu("titles")}
                  >
                    <TitlesPanel titles={upcoming} onWatch={watch} />
                  </PlayerMenu>
                )}
                <PlayerMenu
                  label="Playback speed"
                  text={speed === 1 ? "Speed" : `${speed}x`}
                  icon={Gauge}
                  active={speed !== 1}
                  open={menu === "speed"}
                  onToggle={() => toggleMenu("speed")}
                >
                  <SpeedPanel speed={speed} onChange={setSpeed} />
                </PlayerMenu>
                <PlayerMenu
                  label="Audio and subtitles"
                  text="Subtitles"
                  icon={Captions}
                  open={menu === "subtitles"}
                  onToggle={() => toggleMenu("subtitles")}
                >
                  <SubtitlesPanel
                    audio="English"
                    track={track}
                    onTrack={setTrack}
                    size={captionSize}
                    onSize={setCaptionSize}
                  />
                </PlayerMenu>
                <PlayerMenu
                  label="Settings"
                  text="Settings"
                  icon={Settings}
                  active={sleep > 0}
                  open={menu === "settings"}
                  onToggle={() => toggleMenu("settings")}
                >
                  <SettingsPanel
                    brightness={brightness}
                    onBrightness={setBrightness}
                    fit={fit}
                    onFit={setFit}
                    sleep={sleep}
                    onSleep={setSleep}
                  />
                </PlayerMenu>
                <PlayerMenu
                  label="Keyboard shortcuts"
                  icon={Keyboard}
                  open={menu === "shortcuts"}
                  onToggle={() => toggleMenu("shortcuts")}
                  className="hidden lg:block"
                >
                  <ShortcutsPanel />
                </PlayerMenu>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
                  className={barButton}
                >
                  {fullscreen ? (
                    <Minimize className="h-7 w-7" strokeWidth={1.75} />
                  ) : (
                    <Maximize className="h-7 w-7" strokeWidth={1.75} />
                  )}
                  <span className={barLabel}>Full</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {failed && (
        <Dialog
          image={image}
          heading="Video Didn't Load"
          icon={<RotateCw className="h-5 w-5" />}
          action="Try Again"
          onAction={retry}
          closeLabel="Go Back"
          onClose={goBack}
        >
          <p className="leading-relaxed text-neutral-200">
            The sample film could not be reached. Check your connection, then try
            again.
          </p>
        </Dialog>
      )}

      {askDemo && (
        <DemoDialog
          image={image}
          onContinue={() => {
            rememberNotice();
            setAskDemo(false);
            start();
          }}
          onCancel={goBack}
        />
      )}
    </div>
  );
}
