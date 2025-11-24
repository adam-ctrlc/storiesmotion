"use client";

import { useEffect, useState, useCallback } from "react";
import { api } from "@/lib/axios";
import {
  Search,
  Loader,
  Play,
  ChevronLeft,
  ChevronRight,
  Star,
  Clock,
  Film,
  Info,
  User,
} from "lucide-react";
import Card from "../components/Card";
import Link from "next/link";

export default function page() {
  const [movies, setMovies] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const response = await api.get("/movies");
        console.log(response);
        const movieData = response.data.titles || [];
        setMovies(movieData);
      } catch (error) {
        console.error("Error fetching movies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  const handleSearch = async () => {
    if (searchTerm === "") {
      setIsSearchMode(false);
      setSearchResults([]);
      return;
    }

    if (searchTerm.length < 3) return;

    setSearching(true);
    setIsSearchMode(true);

    try {
      const response = await api.get(
        `/search?q=${encodeURIComponent(searchTerm)}`
      );

      if (response.data.error) {
        console.error("Search API error:", response.data.error);
        setSearchResults([]);
      } else {
        setSearchResults(response.data.results || []);
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleInputChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const displayMovies = isSearchMode ? searchResults : movies;
  const featuredMovies = displayMovies.slice(0, 5);

  const nextSlide = useCallback(() => {
    if (featuredMovies.length > 0) {
      setCurrentSlide((prev) => (prev + 1) % featuredMovies.length);
    }
  }, [featuredMovies.length]);

  const prevSlide = useCallback(() => {
    if (featuredMovies.length > 0) {
      setCurrentSlide(
        (prev) => (prev - 1 + featuredMovies.length) % featuredMovies.length
      );
    }
  }, [featuredMovies.length]);

  // Auto-play carousel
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

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-blue-500/30">
      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled || isSearchMode
          ? "bg-black/80 backdrop-blur-md border-b border-white/5 py-3"
          : "bg-gradient-to-b from-black/80 to-transparent py-6"
          }`}
      >
        <div className="max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-12">
              <Link href="/" className="group">
                <h1 className="text-2xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 group-hover:from-blue-300 group-hover:to-purple-500 transition-all">
                  Stories<span className="font-light text-white">Motion</span>
                </h1>
              </Link>

              {/* Navigation */}
              <nav className="hidden lg:flex items-center gap-8">
                {["Home", "Movies", "TV Shows", "New & Popular", "My List"].map(
                  (item) => (
                    <a
                      key={item}
                      href="#"
                      className="text-sm font-medium text-gray-300 hover:text-white transition-colors relative group"
                    >
                      {item}
                      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 transition-all group-hover:w-full" />
                    </a>
                  )
                )}
              </nav>
            </div>

            {/* Search & Actions */}
            <div className="flex items-center gap-6">
              <div className={`relative transition-all duration-300 ${searching ? "w-72" : "w-64"}`}>
                <div className="relative group">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="text"
                    placeholder="Search titles, people, genres..."
                    value={searchTerm}
                    onChange={handleInputChange}
                    onKeyPress={handleKeyPress}
                    className="w-full pl-10 pr-4 py-2 rounded-full bg-white/10 border border-white/10 focus:bg-black/50 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm text-white placeholder-gray-400 transition-all"
                  />
                  {searchTerm && (
                    <button
                      onClick={handleSearch}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 hover:bg-white/10 rounded-full transition-colors"
                    >
                      {searching ? (
                        <Loader className="animate-spin h-3 w-3 text-blue-500" />
                      ) : (
                        <div className="h-3 w-3 bg-blue-500 rounded-full" />
                      )}
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer hover:bg-white/20 transition-all border border-white/5">
                  <User className="h-4 w-4 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      {!isSearchMode && featuredMovies.length > 0 && (
        <section className="relative h-screen w-full overflow-hidden">
          {/* Background Image with Fade */}
          <div className="absolute inset-0">
            {featuredMovies.map((movie, index) => (
              <div
                key={movie.id}
                className={`absolute inset-0 transition-opacity duration-1000 ${index === currentSlide ? "opacity-100" : "opacity-0"
                  }`}
              >
                {movie.posterLarge || movie.image_url || movie.poster ? (
                  <img
                    src={movie.posterLarge || movie.image_url || movie.poster}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-900" />
                )}
                {/* Gradient Overlays */}
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/50 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
              </div>
            ))}
          </div>

          {/* Content */}
          <div className="relative z-10 h-full flex items-center">
            <div className="max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 w-full">
              <div className="max-w-2xl space-y-6 pt-20">
                <div className="flex items-center gap-3 animate-fade-in">
                  <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded text-xs font-semibold uppercase tracking-wider">
                    Featured
                  </span>
                  {currentFeaturedMovie?.imdb_rating && (
                    <span className="flex items-center gap-1 text-yellow-400 text-sm font-medium">
                      <Star className="h-3 w-3 fill-current" />
                      {currentFeaturedMovie.imdb_rating} IMDB
                    </span>
                  )}
                </div>

                <h1 className="text-5xl sm:text-7xl font-black text-white leading-tight tracking-tight text-shadow-lg">
                  {currentFeaturedMovie?.title}
                </h1>

                <p className="text-lg text-gray-200 line-clamp-3 leading-relaxed max-w-xl text-shadow">
                  {currentFeaturedMovie?.plot_overview}
                </p>

                <div className="flex items-center gap-4 pt-4">
                  <Link href={`/movie/${currentFeaturedMovie?.id}/watch`}>
                    <button className="bg-white text-black px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-200 transition-all transform hover:scale-105 flex items-center gap-3">
                      <Play className="h-6 w-6 fill-current" />
                      Play Now
                    </button>
                  </Link>
                  <Link href={`/movie/${currentFeaturedMovie?.id}`}>
                    <button className="bg-white/20 backdrop-blur-md text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/30 transition-all flex items-center gap-3">
                      <Info className="h-6 w-6" />
                      More Info
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Carousel Indicators */}
          <div className="absolute bottom-12 right-12 z-20 flex gap-3">
            {featuredMovies.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`h-1.5 rounded-full transition-all duration-300 ${index === currentSlide ? "w-8 bg-white" : "w-4 bg-white/30 hover:bg-white/50"
                  }`}
              />
            ))}
          </div>
        </section>
      )}

      {/* Main Content */}
      <main className={`relative z-20 ${!isSearchMode && featuredMovies.length > 0 ? "-mt-32" : "pt-32"} pb-20 px-4 sm:px-8 lg:px-12 max-w-[1920px] mx-auto space-y-16`}>

        {/* Search Results */}
        {isSearchMode && (
          <section>
            <div className="flex items-end gap-4 mb-8 border-b border-white/10 pb-4">
              <h2 className="text-3xl font-bold text-white">Search Results</h2>
              <p className="text-gray-400 pb-1">
                for "{searchTerm}" ({searchResults.length})
              </p>
            </div>

            {searchResults.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
                {searchResults.map((movie) => (
                  <Card key={movie.id} movie={movie} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-32 text-gray-500">
                <Search className="h-16 w-16 mb-4 opacity-20" />
                <p className="text-xl">No results found</p>
              </div>
            )}
          </section>
        )}

        {!isSearchMode && (
          <>
            {/* Trending Section */}
            <section>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <span className="w-1 h-8 bg-blue-500 rounded-full" />
                  Trending Now
                </h2>
                <div className="flex gap-2">
                  <button className="p-2 hover:bg-white/10 rounded-full transition-colors"><ChevronLeft className="h-5 w-5" /></button>
                  <button className="p-2 hover:bg-white/10 rounded-full transition-colors"><ChevronRight className="h-5 w-5" /></button>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
                {displayMovies.slice(0, 12).map((movie) => (
                  <Card key={movie.id} movie={movie} />
                ))}
              </div>
            </section>

            {/* Popular Section */}
            {displayMovies.length > 12 && (
              <section>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    <span className="w-1 h-8 bg-purple-500 rounded-full" />
                    Popular Movies
                  </h2>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
                  {displayMovies.slice(6, 18).map((movie) => (
                    <Card key={movie.id} movie={movie} />
                  ))}
                </div>
              </section>
            )}

            {/* New Releases Section */}
            {displayMovies.length > 12 && (
              <section>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    <span className="w-1 h-8 bg-green-500 rounded-full" />
                    New Releases
                  </h2>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
                  {displayMovies.slice(12, 24).map((movie) => (
                    <Card key={movie.id} movie={movie} variant="compact" />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
