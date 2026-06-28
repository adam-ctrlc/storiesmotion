"use client";

import { useEffect, useState, useCallback, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import {
  Search,
  Loader,
  Play,
  Info,
  ChevronLeft,
  ChevronRight,
  Star,
  Film,
} from "lucide-react";
import Link from "next/link";
import { HomeSkeleton, SearchResultsSkeleton } from "@/components/Skeletons";

/* ---------- helpers ---------- */

const isSeries = (m) => m?.type && m.type !== "movie";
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

const formatRating = (m) => {
  const r = Number(m?.user_rating);
  return Number.isFinite(r) && r > 0 ? r.toFixed(1) : null;
};

const posterOf = (m) => m?.poster || m?.backdrop || m?.image_url || m?.posterLarge;
const backdropOf = (m) => m?.backdrop || m?.poster || m?.image_url || m?.posterLarge;

const filterByTab = (list, tab) =>
  list.filter((m) => (tab === "series" ? isSeries(m) : !isSeries(m)));

/* ---------- small presentational pieces ---------- */

function Meta({ movie }) {
  const rating = formatRating(movie);
  const genre = movie?.genre_names?.[0];
  const bits = [
    movie?.year ? String(movie.year) : null,
    genre || typeLabel(movie),
  ].filter(Boolean);

  return (
    <div className="flex items-center gap-1.5 pt-1.5 text-xs text-gray-400">
      {rating && (
        <span className="flex items-center gap-1 font-medium text-yellow-400">
          <Star className="h-3 w-3 fill-current" />
          {rating}
        </span>
      )}
      {bits.map((b, i) => (
        <span key={b + i} className="flex items-center gap-1.5">
          {(rating || i > 0) && <span className="text-gray-600">•</span>}
          {b}
        </span>
      ))}
    </div>
  );
}

function PosterCard({ movie, rank, width = "w-[150px] sm:w-[170px]" }) {
  const img = posterOf(movie);
  return (
    <Link
      href={`/movie/${movie.id}`}
      className={`group/card shrink-0 ${width}`}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-gray-900 ring-1 ring-white/5 transition-all duration-300 group-hover/card:ring-blue-500/40 group-hover/card:-translate-y-1">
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

        {rank != null && (
          <span className="absolute left-0 top-0 flex flex-col items-center rounded-br-lg bg-gradient-to-br from-blue-500 to-purple-600 px-1.5 py-1 leading-none shadow-lg">
            <span className="text-[8px] font-bold uppercase tracking-wider text-white/80">
              Top
            </span>
            <span className="text-sm font-black text-white">
              {String(rank).padStart(2, "0")}
            </span>
          </span>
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
      <Meta movie={movie} />
    </Link>
  );
}

function BackdropCard({ movie }) {
  const img = backdropOf(movie);
  return (
    <Link
      href={`/movie/${movie.id}`}
      className="group/card shrink-0 w-[260px] sm:w-[300px]"
    >
      <div className="relative aspect-video overflow-hidden rounded-xl bg-gray-900 ring-1 ring-white/5 transition-all duration-300 group-hover/card:ring-blue-500/40 group-hover/card:-translate-y-1">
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
      <Meta movie={movie} />
    </Link>
  );
}

function Tabs({ value, onChange }) {
  return (
    <div className="flex items-center gap-5 text-sm">
      {["movies", "series"].map((t) => (
        <button
          key={t}
          onClick={() => onChange(t)}
          className={`relative pb-1 capitalize transition-colors ${
            value === t ? "text-white" : "text-gray-500 hover:text-gray-300"
          }`}
        >
          {t}
          {value === t && (
            <span className="absolute -bottom-px left-0 right-0 h-0.5 rounded-full bg-blue-500" />
          )}
        </button>
      ))}
    </div>
  );
}

function Row({ title, accent = "bg-blue-500", action, children }) {
  const trackRef = useRef(null);

  const scroll = (dir) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between px-4 sm:px-8 lg:px-12">
        <h2 className="flex items-center gap-3 text-xl font-bold text-white">
          <span className={`h-6 w-1 rounded-full ${accent}`} />
          {title}
        </h2>
        {action}
      </div>

      <div className="group/row relative">
        <div
          ref={trackRef}
          className="scrollbar-hide flex gap-4 overflow-x-auto px-4 pb-2 sm:px-8 lg:px-12"
        >
          {children}
        </div>

        <button
          onClick={() => scroll(-1)}
          aria-label="Scroll left"
          className="absolute left-0 top-0 bottom-0 hidden w-16 items-center justify-start bg-gradient-to-r from-[#0a0a0a] to-transparent pl-2 text-white opacity-0 transition-opacity duration-300 group-hover/row:opacity-100 md:flex"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 backdrop-blur-md hover:bg-white/20">
            <ChevronLeft className="h-5 w-5" />
          </span>
        </button>
        <button
          onClick={() => scroll(1)}
          aria-label="Scroll right"
          className="absolute right-0 top-0 bottom-0 hidden w-16 items-center justify-end bg-gradient-to-l from-[#0a0a0a] to-transparent pr-2 text-white opacity-0 transition-opacity duration-300 group-hover/row:opacity-100 md:flex"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 backdrop-blur-md hover:bg-white/20">
            <ChevronRight className="h-5 w-5" />
          </span>
        </button>
      </div>
    </section>
  );
}

/* ---------- page ---------- */

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("search") || "";

  const [movies, setMovies] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [trendingTab, setTrendingTab] = useState("movies");
  const [topRatedTab, setTopRatedTab] = useState("movies");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const response = await api.get("/movies");
        setMovies(response.data.titles || []);
      } catch (error) {
        console.error("Error fetching movies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  // The URL (?search=term) is the source of truth. Submitting just updates the
  // URL; the effect below reacts to it (so navigating to "/" clears search too).
  const handleSearch = () => {
    const term = searchTerm.trim();
    if (term && term.length < 3) return;
    router.replace(term ? `/?search=${encodeURIComponent(term)}` : "/", {
      scroll: false,
    });
  };

  const handleInputChange = (e) => setSearchTerm(e.target.value);
  const handleKeyPress = (e) => e.key === "Enter" && handleSearch();

  // React to ?search= — runs on first load and on every client navigation
  useEffect(() => {
    const term = urlQuery.trim();

    if (term.length < 3) {
      setIsSearchMode(false);
      setSearching(false);
      setSearchResults([]);
      return;
    }

    setSearchTerm(urlQuery);
    setSearchOpen(true);
    setIsSearchMode(true);
    setSearching(true);
    setSearchResults([]);

    let active = true;
    api
      .get(`/search?q=${encodeURIComponent(term)}`)
      .then((response) => {
        if (!active) return;
        setSearchResults(response.data.error ? [] : response.data.results || []);
      })
      .catch((error) => {
        if (!active) return;
        console.error("Search error:", error);
        setSearchResults([]);
      })
      .finally(() => active && setSearching(false));

    return () => {
      active = false;
    };
  }, [urlQuery]);

  const displayMovies = isSearchMode ? searchResults : movies;
  const featuredMovies = displayMovies.slice(0, 5);

  const nextSlide = useCallback(() => {
    if (featuredMovies.length > 0)
      setCurrentSlide((prev) => (prev + 1) % featuredMovies.length);
  }, [featuredMovies.length]);

  useEffect(() => {
    if (!isSearchMode && featuredMovies.length > 0) {
      const interval = setInterval(nextSlide, 8000);
      return () => clearInterval(interval);
    }
  }, [isSearchMode, featuredMovies.length, nextSlide]);

  const currentFeaturedMovie =
    featuredMovies.length > 0
      ? featuredMovies[currentSlide] || featuredMovies[0]
      : null;

  // derived rows
  const top10 = movies.slice(0, 10);
  const trending = filterByTab(movies, trendingTab).slice(0, 18);
  const topRated = filterByTab(
    [...movies].filter((m) => formatRating(m)),
    topRatedTab
  )
    .sort((a, b) => Number(b.user_rating) - Number(a.user_rating))
    .slice(0, 18);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-blue-500/30">
      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled || isSearchMode
            ? "bg-black/80 py-3 backdrop-blur-md"
            : "bg-gradient-to-b from-black/80 to-transparent py-5"
        }`}
      >
        <div className="mx-auto flex max-w-[1920px] items-center justify-between px-4 sm:px-8 lg:px-12">
          <Link href="/" className="group flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/20">
              <Play className="h-4 w-4 fill-white text-white" />
            </span>
            <h1 className="bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-xl font-bold tracking-tight text-transparent transition-all group-hover:from-blue-300 group-hover:to-purple-500">
              Stories<span className="font-light text-white">Motion</span>
            </h1>
          </Link>

          <div
            className={`flex items-center overflow-hidden rounded-full border border-white/10 bg-white/10 transition-all duration-300 ${
              searchOpen ? "w-48 sm:w-64 px-1" : "w-9"
            }`}
          >
            <button
              onClick={() => {
                if (searchOpen && searchTerm) handleSearch();
                else setSearchOpen((o) => !o);
              }}
              aria-label="Search"
              className="flex h-9 w-9 shrink-0 items-center justify-center text-gray-300 hover:text-white"
            >
              {searching ? (
                <Loader className="h-4 w-4 animate-spin text-blue-500" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </button>
            <input
              type="text"
              placeholder="Search titles..."
              value={searchTerm}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              className={`w-full bg-transparent pr-3 text-sm text-white placeholder-gray-400 outline-none ${
                searchOpen ? "block" : "hidden"
              }`}
            />
          </div>
        </div>
      </header>

      {/* Loading */}
      {loading && <HomeSkeleton />}

      {/* Hero */}
      {!loading && !isSearchMode && currentFeaturedMovie && (
        <section className="relative h-[88vh] w-full overflow-hidden">
          <div className="absolute inset-0">
            {featuredMovies.map((movie, index) => {
              const img = backdropOf(movie);
              return (
                <div
                  key={movie.id}
                  className={`absolute inset-0 transition-opacity duration-1000 ${
                    index === currentSlide ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {img ? (
                    <img
                      src={img}
                      alt={movie.title}
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className="h-full w-full bg-gray-900" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/10 to-transparent" />
                </div>
              );
            })}
          </div>

          <div className="relative z-10 flex h-full items-end">
            <div className="mx-auto w-full max-w-[1920px] px-4 pb-28 sm:px-8 lg:px-12">
              <div className="max-w-2xl space-y-5">
                <h1 className="text-5xl font-black uppercase leading-none tracking-tight text-white text-shadow-lg sm:text-6xl lg:text-7xl">
                  {currentFeaturedMovie.title}
                </h1>

                <div className="flex flex-wrap items-center gap-2.5 text-sm text-gray-200">
                  {formatRating(currentFeaturedMovie) && (
                    <span className="flex items-center gap-1 font-semibold text-yellow-400">
                      <Star className="h-4 w-4 fill-current" />
                      {formatRating(currentFeaturedMovie)}
                    </span>
                  )}
                  {currentFeaturedMovie.year && (
                    <>
                      <span className="text-gray-600">•</span>
                      <span>{currentFeaturedMovie.year}</span>
                    </>
                  )}
                  <span className="text-gray-600">•</span>
                  <span>
                    {currentFeaturedMovie.genre_names?.[0] ||
                      typeLabel(currentFeaturedMovie)}
                  </span>
                </div>

                <p className="line-clamp-2 max-w-xl text-base leading-relaxed text-gray-300 text-shadow">
                  {currentFeaturedMovie.plot_overview}
                </p>

                <div className="flex items-center gap-3 pt-2">
                  <Link href={`/movie/${currentFeaturedMovie.id}/watch`}>
                    <button className="flex items-center gap-2 rounded-full bg-white px-7 py-3 font-semibold text-black transition-transform hover:scale-105">
                      <Play className="h-5 w-5 fill-current" />
                      Play
                    </button>
                  </Link>
                  <Link href={`/movie/${currentFeaturedMovie.id}`}>
                    <button className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-7 py-3 font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20">
                      <Info className="h-5 w-5" />
                      See More
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-28 right-12 z-20 hidden gap-2 lg:flex">
            {featuredMovies.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  index === currentSlide
                    ? "w-8 bg-white"
                    : "w-4 bg-white/30 hover:bg-white/50"
                }`}
              />
            ))}
          </div>
        </section>
      )}

      {/* Search results */}
      {!loading && isSearchMode && (
        <main className="px-4 pb-20 pt-28 sm:px-8 lg:px-12">
          <div className="mb-8 flex items-end gap-4 border-b border-white/10 pb-4">
            <h2 className="text-3xl font-bold">Search Results</h2>
            <p className="pb-1 text-gray-400">
              for "{searchTerm}"
              {searching ? "" : ` (${searchResults.length})`}
            </p>
          </div>

          {searching ? (
            <SearchResultsSkeleton />
          ) : searchResults.length > 0 ? (
            <div className="grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
              {searchResults.map((movie) => (
                <PosterCard key={movie.id} movie={movie} width="w-full" />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-32 text-gray-500">
              <Search className="mb-4 h-16 w-16 opacity-20" />
              <p className="text-xl">No results found</p>
            </div>
          )}
        </main>
      )}

      {/* Rows */}
      {!loading && !isSearchMode && movies.length > 0 && (
        <main className="relative z-20 -mt-20 space-y-12 pb-24">
          <Row title="TOP 10 Today" accent="bg-blue-500">
            {top10.map((movie, i) => (
              <PosterCard key={movie.id} movie={movie} rank={i + 1} />
            ))}
          </Row>

          <Row
            title="Trending Today"
            accent="bg-purple-500"
            action={<Tabs value={trendingTab} onChange={setTrendingTab} />}
          >
            {trending.map((movie) => (
              <BackdropCard key={movie.id} movie={movie} />
            ))}
          </Row>

          <Row
            title="Top Rated"
            accent="bg-green-500"
            action={<Tabs value={topRatedTab} onChange={setTopRatedTab} />}
          >
            {topRated.map((movie) => (
              <PosterCard key={movie.id} movie={movie} />
            ))}
          </Row>
        </main>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
