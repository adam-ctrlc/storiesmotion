"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import {
  ArrowLeft,
  Play,
  Plus,
  Share2,
  Sparkles,
  Star,
  Clock,
  Globe,
  Calendar,
  Award,
  Tv,
  Home,
  Volume2,
  VolumeX,
  Film,
  Users,
  Copy,
  Facebook,
  Twitter,
  Check,
} from "lucide-react";
import Link from "next/link";
import { MovieDetailSkeleton } from "@/components/Skeletons";
import { SHARE, SITE } from "@/config";

/* ---------- helpers ---------- */

const formatRating = (m) => {
  const r = Number(m?.user_rating);
  return Number.isFinite(r) && r > 0 ? r.toFixed(1) : null;
};
const posterOf = (m) => m?.poster || m?.backdrop || m?.image_url;
const backdropOf = (m) => m?.backdrop || m?.poster || m?.image_url;
const typeLabel = (m) => {
  switch (m?.type) {
    case undefined:
    case null:
    case "":
    case "movie":
      return "Movie";
    default:
      return "TV Show";
  }
};

// Extract the 11-char YouTube video id from a watch/embed/short url
const youtubeId = (url) => {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/
  );
  return match ? match[1] : null;
};

/* ---------- recommendation card (landscape) ---------- */

function RecCard({ movie }) {
  const img = backdropOf(movie);
  const rating = formatRating(movie);
  return (
    <Link href={`/movie/${movie.id}`} className="group/card">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-gray-900 ring-1 ring-white/5 transition-all duration-300 group-hover/card:-translate-y-1 group-hover/card:ring-blue-500/40">
        {img ? (
          <img
            src={img}
            alt={movie.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover/card:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gray-800">
            <Film className="h-8 w-8 text-gray-600" />
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-black">
            <Play className="h-5 w-5 fill-current" />
          </div>
        </div>
      </div>
      <h3 className="line-clamp-1 pt-2 text-sm font-semibold text-gray-100 transition-colors group-hover/card:text-blue-400">
        {movie.title}
      </h3>
      <div className="flex items-center gap-1.5 pt-1 text-xs text-gray-400">
        {rating && (
          <span className="flex items-center gap-1 font-medium text-yellow-400">
            <Star className="h-3 w-3 fill-current" />
            {rating}
          </span>
        )}
        {rating && <span className="text-gray-600">•</span>}
        {movie.year && <span>{movie.year}</span>}
        <span className="text-gray-600">•</span>
        <span>{typeLabel(movie)}</span>
      </div>
    </Link>
  );
}

/* ---------- page ---------- */

export default function MovieDetails() {
  const params = useParams();
  const router = useRouter();
  const similarsRef = useRef(null);

  const [movie, setMovie] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAllCast, setShowAllCast] = useState(false);
  const [showAllCrew, setShowAllCrew] = useState(false);
  const [showShareDropdown, setShowShareDropdown] = useState(false);
  const [copiedText, setCopiedText] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Watchlist is persisted in localStorage keyed by title id
  useEffect(() => {
    if (!params.id) return;
    try {
      const list = JSON.parse(localStorage.getItem("watchlist") || "[]");
      setInWatchlist(list.includes(String(params.id)));
    } catch {
      setInWatchlist(false);
    }
  }, [params.id]);

  const toggleWatchlist = () => {
    try {
      const id = String(params.id);
      const list = JSON.parse(localStorage.getItem("watchlist") || "[]");
      const next = list.includes(id)
        ? list.filter((x) => x !== id)
        : [...list, id];
      localStorage.setItem("watchlist", JSON.stringify(next));
      setInWatchlist(next.includes(id));
    } catch (err) {
      console.error("Failed to update watchlist:", err);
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

  // "You may like" — popular titles (excluding the current one)
  useEffect(() => {
    let active = true;
    api
      .get("/movies")
      .then((r) => active && setRecommendations(r.data.titles || []))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showShareDropdown && !event.target.closest(".share-menu")) {
        setShowShareDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showShareDropdown]);

  const handleCopy = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(type);
      setTimeout(() => setCopiedText(""), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  const handleSocialShare = (platform) => {
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(
      `Check out "${movie?.title}" on ${SITE.name}!`
    );
    const urls = {
      facebook: SHARE.facebook(encodedUrl),
      twitter: SHARE.twitter(encodedUrl, encodedText),
    };
    if (urls[platform]) window.open(urls[platform], "_blank", "width=600,height=400");
  };

  if (loading) {
    return <MovieDetailSkeleton />;
  }

  if (error || !movie) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] px-4">
        <div className="w-full max-w-md rounded-3xl border border-white/5 bg-white/[0.03] p-10 text-center backdrop-blur-sm">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 ring-1 ring-blue-500/30">
            <Film className="h-9 w-9 text-blue-400" />
          </div>
          <h2 className="mb-2 text-2xl font-bold text-white">Movie Not Found</h2>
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
            <Link
              href="/"
              className="flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10"
            >
              <Home className="h-4 w-4" />
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const rating = formatRating(movie);
  const backdrop = backdropOf(movie);
  const trailerVideoId = youtubeId(movie.trailer);

  const metaBits = [
    movie.year ? String(movie.year) : null,
    ...(movie.genre_names?.length ? movie.genre_names.slice(0, 3) : [typeLabel(movie)]),
  ].filter(Boolean);

  const cast = movie.cast || [];
  const crew = movie.crew || [];
  const recs = recommendations
    .filter((m) => String(m.id) !== String(movie.id))
    .slice(0, 12);

  const scrollToSimilars = () =>
    similarsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-blue-500/30">
      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-black/80 py-3 backdrop-blur-md"
            : "bg-gradient-to-b from-black/80 to-transparent py-5"
        }`}
      >
        <div className="mx-auto flex max-w-[1920px] items-center gap-5 px-4 sm:px-8 lg:px-12">
          <button
            onClick={() => router.back()}
            className="group flex h-9 w-9 items-center justify-center rounded-full bg-white/10 backdrop-blur-md transition-colors hover:bg-white/20"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5 text-white transition-transform group-hover:-translate-x-0.5" />
          </button>
          <Link href="/" className="group flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/20">
              <Play className="h-4 w-4 fill-white text-white" />
            </span>
            <h1 className="bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-xl font-bold tracking-tight text-transparent transition-all group-hover:from-blue-300 group-hover:to-purple-500">
              Stories<span className="font-light text-white">Motion</span>
            </h1>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative h-[92vh] w-full overflow-hidden">
        <div className="absolute inset-0">
          {backdrop ? (
            <img
              src={backdrop}
              alt={movie.title}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gray-900">
              <Film className="h-32 w-32 text-gray-600" />
            </div>
          )}

          {/* Autoplaying, muted trailer layered over the backdrop */}
          {trailerVideoId && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <iframe
                key={muted ? "muted" : "unmuted"}
                title={`${movie.title} trailer`}
                src={`https://www.youtube.com/embed/${trailerVideoId}?autoplay=1&mute=${
                  muted ? 1 : 0
                }&controls=0&loop=1&playlist=${trailerVideoId}&modestbranding=1&playsinline=1&rel=0&showinfo=0&iv_load_policy=3&disablekb=1&fs=0&cc_load_policy=0&color=white`}
                allow="autoplay; encrypted-media"
                className="absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2 scale-125"
              />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/20 to-transparent" />
        </div>

        {/* Mute / unmute the trailer */}
        {trailerVideoId && (
          <button
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute trailer" : "Mute trailer"}
            className="absolute right-4 top-20 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-colors hover:bg-black/60 sm:right-8 lg:right-12"
          >
            {muted ? (
              <VolumeX className="h-5 w-5" />
            ) : (
              <Volume2 className="h-5 w-5" />
            )}
          </button>
        )}

        <div className="relative z-10 flex h-full items-end">
          <div className="mx-auto w-full max-w-[1920px] px-4 pb-28 sm:px-8 lg:px-12">
            <div className="max-w-3xl space-y-5">
              <h1 className="text-5xl font-black uppercase leading-none tracking-tight text-white text-shadow-lg sm:text-6xl lg:text-7xl">
                {movie.title}
              </h1>

              <div className="flex flex-wrap items-center gap-2 text-sm text-gray-200">
                {rating && (
                  <span className="flex items-center gap-1 font-semibold text-yellow-400">
                    <Star className="h-4 w-4 fill-current" />
                    {rating}
                  </span>
                )}
                {metaBits.map((b, i) => (
                  <span key={b + i} className="flex items-center gap-2">
                    {(rating || i > 0) && <span className="text-gray-600">•</span>}
                    {b}
                  </span>
                ))}
                {movie.runtime_minutes && (
                  <span className="flex items-center gap-2">
                    <span className="text-gray-600">•</span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {movie.runtime_minutes}m
                    </span>
                  </span>
                )}
              </div>

              {movie.plot_overview && (
                <p className="max-w-2xl text-base font-light leading-relaxed text-gray-300 text-shadow sm:text-lg">
                  {movie.plot_overview}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href={`/movie/${movie.id}/watch`}>
                  <button className="flex items-center gap-2 rounded-full bg-white px-7 py-3 font-semibold text-black transition-transform hover:scale-105">
                    <Play className="h-5 w-5 fill-current" />
                    Play
                  </button>
                </Link>

                <button
                  onClick={toggleWatchlist}
                  aria-label={
                    inWatchlist ? "Remove from watchlist" : "Add to watchlist"
                  }
                  className={`flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
                    inWatchlist
                      ? "border-blue-400/40 bg-blue-500/20 text-blue-300 hover:bg-blue-500/30"
                      : "border-white/20 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {inWatchlist ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <Plus className="h-5 w-5" />
                  )}
                </button>

                {recs.length > 0 && (
                  <button
                    onClick={scrollToSimilars}
                    className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20"
                  >
                    <Sparkles className="h-5 w-5" />
                    Similars
                  </button>
                )}

                <div className="share-menu relative">
                  <button
                    onClick={() => setShowShareDropdown(!showShareDropdown)}
                    aria-label="Share"
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-md transition-colors hover:bg-white/20"
                  >
                    <Share2 className="h-5 w-5" />
                  </button>

                  {showShareDropdown && (
                    <div className="absolute bottom-full left-0 z-50 mb-4 w-72 rounded-2xl border border-white/10 bg-[#161616] p-4 shadow-2xl">
                      <div className="space-y-3">
                        <button
                          onClick={() => {
                            handleCopy(shareUrl, "url");
                            setShowShareDropdown(false);
                          }}
                          className="flex w-full items-center gap-3 rounded-xl bg-white/5 px-4 py-3 transition-colors hover:bg-white/10"
                        >
                          {copiedText === "url" ? (
                            <Check className="h-4 w-4 text-green-400" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                          <span className="text-sm font-medium">Copy Link</span>
                        </button>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => handleSocialShare("facebook")}
                            className="flex items-center justify-center gap-2 rounded-xl bg-[#1877F2] px-4 py-3 transition-colors hover:bg-[#1864D9]"
                          >
                            <Facebook className="h-4 w-4" />
                            <span className="text-sm font-medium">Facebook</span>
                          </button>
                          <button
                            onClick={() => handleSocialShare("twitter")}
                            className="flex items-center justify-center gap-2 rounded-xl bg-[#1DA1F2] px-4 py-3 transition-colors hover:bg-[#1A91DA]"
                          >
                            <Twitter className="h-4 w-4" />
                            <span className="text-sm font-medium">Twitter</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      <div className="relative z-20 mx-auto -mt-16 max-w-[1920px] space-y-16 px-4 pb-24 sm:px-8 lg:px-12">
        {/* Details — quick facts strip */}
        {(movie.original_language ||
          movie.release_date ||
          movie.critic_score ||
          movie.network_names?.length > 0) && (
          <section className="flex flex-wrap items-start justify-center gap-x-12 gap-y-8 rounded-2xl border border-white/5 bg-white/[0.03] px-6 py-7 backdrop-blur-sm sm:gap-x-16">
            {movie.original_language && (
              <div className="flex flex-col items-center gap-2 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-500/10 text-blue-400">
                  <Globe className="h-5 w-5" />
                </span>
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  Language
                </p>
                <p className="font-semibold text-white">
                  {movie.original_language.toUpperCase()}
                </p>
              </div>
            )}

            {movie.release_date && (
              <div className="flex flex-col items-center gap-2 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-500/10 text-purple-400">
                  <Calendar className="h-5 w-5" />
                </span>
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  Released
                </p>
                <p className="font-semibold text-white">
                  {new Date(movie.release_date).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
            )}

            {movie.critic_score && (
              <div className="flex flex-col items-center gap-2 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-green-500/10 text-green-400">
                  <Award className="h-5 w-5" />
                </span>
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  Critic Score
                </p>
                <p className="font-semibold text-green-400">
                  {movie.critic_score}%
                </p>
              </div>
            )}

            {movie.network_names?.length > 0 && (
              <div className="flex flex-col items-center gap-2 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/5 text-gray-300">
                  <Tv className="h-5 w-5" />
                </span>
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  {movie.type === "tv_series" ? "Networks" : "Studios"}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {movie.network_names.map((network) => (
                    <span
                      key={network}
                      className="rounded-md bg-white/5 px-2 py-0.5 text-sm font-medium text-gray-200"
                    >
                      {network}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Actors */}
        {cast.length > 0 && (
          <section className="space-y-5">
            <h2 className="flex items-center gap-3 text-2xl font-bold text-white">
              <span className="h-7 w-1 rounded-full bg-blue-500" />
              Actors
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(showAllCast ? cast : cast.slice(0, 9)).map((actor, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.03] p-3 transition-colors hover:border-white/10 hover:bg-white/[0.06]"
                >
                  <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-full bg-gray-800 ring-1 ring-white/10">
                    {actor.headshot ? (
                      <img
                        src={actor.headshot}
                        alt={actor.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Users className="h-5 w-5 text-gray-600" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="truncate font-semibold text-white">
                      {actor.name}
                    </h4>
                    <p className="truncate text-sm text-gray-400">
                      {actor.character}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {cast.length > 9 && (
              <button
                onClick={() => setShowAllCast(!showAllCast)}
                className="rounded-full bg-white/5 px-6 py-2 text-sm font-medium transition-colors hover:bg-white/10"
              >
                {showAllCast ? "Show Less" : "View All Actors"}
              </button>
            )}
          </section>
        )}

        {/* Media / trailer */}
        {movie.trailer && (
          <section className="space-y-5">
            <h2 className="flex items-center gap-3 text-2xl font-bold text-white">
              <span className="h-7 w-1 rounded-full bg-purple-500" />
              Media
            </h2>
            <div className="aspect-video w-full max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-black">
              <iframe
                src={movie.trailer.replace("watch?v=", "embed/")}
                title={`${movie.title} Trailer`}
                className="h-full w-full"
                allowFullScreen
              />
            </div>
          </section>
        )}

        {/* Crew */}
        {crew.length > 0 && (
          <section className="space-y-5">
            <h2 className="flex items-center gap-3 text-2xl font-bold text-white">
              <span className="h-7 w-1 rounded-full bg-green-500" />
              Crew
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(showAllCrew ? crew : crew.slice(0, 6)).map((member, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.03] p-4 transition-colors hover:border-white/10"
                >
                  <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-full bg-gray-800">
                    {member.headshot ? (
                      <img
                        src={member.headshot}
                        alt={member.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Users className="h-5 w-5 text-gray-600" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-bold text-white">
                      {member.name}
                    </h4>
                    <p className="truncate text-xs text-blue-400">{member.job}</p>
                  </div>
                </div>
              ))}
            </div>
            {crew.length > 6 && (
              <button
                onClick={() => setShowAllCrew(!showAllCrew)}
                className="rounded-full bg-white/5 px-6 py-2 text-sm font-medium transition-colors hover:bg-white/10"
              >
                {showAllCrew ? "Show Less" : "View All Crew"}
              </button>
            )}
          </section>
        )}

        {/* You may like */}
        {recs.length > 0 && (
          <section ref={similarsRef} className="space-y-5 scroll-mt-24">
            <h2 className="flex items-center gap-3 text-2xl font-bold text-white">
              <span className="h-7 w-1 rounded-full bg-blue-500" />
              You may like
            </h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {recs.map((m) => (
                <RecCard key={m.id} movie={m} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
