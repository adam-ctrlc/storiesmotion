"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import {
  ArrowLeft,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  RotateCcw,
  RotateCw,
  Home,
  Film,
} from "lucide-react";
import { WatchSkeleton } from "@/components/Skeletons";
import { STREAMING_SERVICES } from "@/config";

/* ---------- helpers ---------- */

const formatRuntime = (min) => {
  if (!min) return null;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}h ${m}m`;
};

const formatClock = (totalSeconds) => {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) totalSeconds = 0;
  const s = Math.floor(totalSeconds % 60);
  const m = Math.floor((totalSeconds / 60) % 60);
  const h = Math.floor(totalSeconds / 3600);
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};

export default function WatchMovie() {
  const params = useParams();
  const router = useRouter();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const controlsTimeoutRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      containerRef.current?.requestFullscreen?.().catch(() => {});
    }
  };

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/movies/${params.id}`);
        setMovie(response.data);
      } catch (error) {
        console.error("Error fetching movie details:", error);
        setError("Failed to load movie details");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) fetchMovieDetails();
  }, [params.id]);

  useEffect(() => {
    const handleMouseMove = () => {
      setShowControls(true);
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      controlsTimeoutRef.current = setTimeout(() => {
        if (isPlaying) setShowControls(false);
      }, 3000);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [isPlaying]);

  const totalSeconds = (movie?.runtime_minutes || 0) * 60;

  const handlePlayPause = () => {
    if (!isPlaying) setShowModal(true);
    else setIsPlaying(false);
  };

  const handleMute = () => setIsMuted(!isMuted);

  const handleProgressClick = (e) => {
    const bar = e.currentTarget;
    const newProgress = (e.nativeEvent.offsetX / bar.offsetWidth) * 100;
    setProgress(Math.min(100, Math.max(0, newProgress)));
  };

  const seekBy = (seconds) => {
    if (!totalSeconds) return;
    const delta = (seconds / totalSeconds) * 100;
    setProgress((p) => Math.min(100, Math.max(0, p + delta)));
  };

  if (loading) {
    return <WatchSkeleton />;
  }

  if (error || !movie) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black px-4">
        <div className="w-full max-w-md rounded-3xl border border-white/5 bg-white/[0.03] p-10 text-center backdrop-blur-sm">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 ring-1 ring-blue-500/30">
            <Film className="h-9 w-9 text-blue-400" />
          </div>
          <h2 className="mb-2 text-2xl font-bold text-white">
            Movie Not Available
          </h2>
          <p className="mb-8 text-gray-400">
            {error || "The requested movie could not be found."}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              onClick={() => router.back()}
              className="flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-black transition-transform hover:scale-105"
            >
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </button>
            <button
              onClick={() => router.push("/")}
              className="flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10"
            >
              <Home className="h-4 w-4" />
              Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const meta = [
    movie.year ? String(movie.year) : null,
    movie.genre_names?.[0],
    formatRuntime(movie.runtime_minutes),
  ].filter(Boolean);

  const backdrop = movie.backdrop || movie.poster;

  return (
    <div
      ref={containerRef}
      className="group relative h-screen w-full overflow-hidden bg-black"
    >
      {/* Background */}
      <div className="absolute inset-0">
        {backdrop ? (
          <img
            src={backdrop}
            alt={movie.title}
            className={`h-full w-full object-cover transition-opacity duration-700 ${
              isPlaying ? "opacity-30" : "opacity-50"
            }`}
          />
        ) : (
          <div className="h-full w-full bg-gray-900" />
        )}
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/40" />
      </div>

      {/* Controls overlay */}
      <div
        className={`absolute inset-0 z-30 flex flex-col justify-between transition-opacity duration-500 ${
          showControls ? "opacity-100" : "cursor-none opacity-0"
        }`}
      >
        {/* Top: back */}
        <div className="p-5 sm:p-6">
          <button
            onClick={() => router.back()}
            className="group/back flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
            aria-label="Go back"
          >
            <ArrowLeft className="h-6 w-6 transition-transform group-hover/back:-translate-x-0.5" />
          </button>
        </div>

        {/* Bottom: info + progress + controls */}
        <div className="space-y-4 px-5 pb-5 sm:px-8 sm:pb-7">
          {/* Title / meta / description */}
          <div className="max-w-2xl space-y-1.5">
            <h1 className="text-4xl font-black uppercase leading-none tracking-tight text-white text-shadow-lg sm:text-5xl">
              {movie.title}
            </h1>
            {meta.length > 0 && (
              <p className="text-sm font-medium text-gray-300">
                {meta.join("  ·  ")}
              </p>
            )}
            {movie.plot_overview && (
              <p className="line-clamp-2 max-w-xl pt-1 text-sm leading-relaxed text-gray-400 text-shadow">
                {movie.plot_overview}
              </p>
            )}
          </div>

          {/* Progress bar */}
          <div className="flex items-center gap-4">
            <div
              className="group/progress relative h-1.5 flex-1 cursor-pointer rounded-full bg-white/20"
              onClick={handleProgressClick}
            >
              <div
                className="absolute left-0 top-0 h-full rounded-full bg-blue-500"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute right-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-blue-500 shadow-lg ring-2 ring-white" />
              </div>
            </div>
            <span className="shrink-0 text-xs font-medium tabular-nums text-gray-300">
              {formatClock((progress / 100) * totalSeconds)} /{" "}
              {formatClock(totalSeconds)}
            </span>
          </div>

          {/* Control bar */}
          <div className="flex items-center justify-between">
            {/* Left cluster */}
            <div className="flex items-center gap-5 text-white">
              <button
                onClick={handlePlayPause}
                className="transition-colors hover:text-blue-400"
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <Pause className="h-7 w-7 fill-current" />
                ) : (
                  <Play className="h-7 w-7 fill-current" />
                )}
              </button>

              <button
                onClick={() => seekBy(-10)}
                className="relative text-white/90 transition-colors hover:text-white"
                aria-label="Rewind 10 seconds"
              >
                <RotateCcw className="h-7 w-7" />
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold">
                  10
                </span>
              </button>

              <button
                onClick={() => seekBy(10)}
                className="relative text-white/90 transition-colors hover:text-white"
                aria-label="Forward 10 seconds"
              >
                <RotateCw className="h-7 w-7" />
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold">
                  10
                </span>
              </button>

              <button
                onClick={handleMute}
                className="text-white/90 transition-colors hover:text-white"
                aria-label={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? (
                  <VolumeX className="h-6 w-6" />
                ) : (
                  <Volume2 className="h-6 w-6" />
                )}
              </button>
            </div>

            {/* Right cluster */}
            <div className="flex items-center gap-4 text-white/80">
              <button
                onClick={toggleFullscreen}
                className="transition-colors hover:text-white"
                aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              >
                {isFullscreen ? (
                  <Minimize className="h-6 w-6" />
                ) : (
                  <Maximize className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Center play (before first play) */}
      {!isPlaying && (
        <button
          onClick={handlePlayPause}
          className="group/play absolute inset-0 z-20 flex items-center justify-center"
          aria-label="Play movie"
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-md transition-all duration-300 group-hover/play:scale-110 group-hover/play:bg-white/20">
            <Play className="ml-1 h-9 w-9 fill-white text-white" />
          </span>
        </button>
      )}

      {/* Demo modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="mx-auto w-full max-w-md rounded-2xl border border-white/10 bg-[#161616] p-6 shadow-2xl duration-200 animate-in fade-in zoom-in sm:p-8">
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 ring-1 ring-blue-500/30">
                <Film className="h-8 w-8 text-blue-400" />
              </div>
              <h2 className="mb-4 text-2xl font-bold text-white">Demo Only</h2>
              <p className="mb-6 leading-relaxed text-gray-300">
                This is a portfolio project for demonstration purposes only. No
                actual video content is available here.
              </p>
              <div className="mb-8 rounded-xl border border-white/5 bg-white/5 p-4">
                <p className="mb-2 text-sm text-gray-400">
                  Please watch legally on:
                </p>
                <div className="flex flex-wrap justify-center gap-3 text-sm font-medium text-white">
                  {STREAMING_SERVICES.map((service) => (
                    <span
                      key={service.name}
                      className="rounded-md px-3 py-1"
                      style={{ backgroundColor: service.color }}
                    >
                      {service.name}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setIsPlaying(true);
                  }}
                  className="w-full rounded-full bg-white px-6 py-3 font-bold text-black transition-colors hover:bg-gray-200"
                >
                  I Understand, Continue Demo
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="py-2 text-sm text-gray-400 transition-colors hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
