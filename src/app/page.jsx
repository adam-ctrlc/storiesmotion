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
      const interval = setInterval(nextSlide, 5000);
      return () => clearInterval(interval);
    }
  }, [isSearchMode, featuredMovies.length, nextSlide]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900">
        {/* Header with Search - Loading State */}
        <header className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/80 to-transparent">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-white">
                  Stories in Motion
                </h1>
              </div>

              {/* Navigation - Loading */}
              <nav className="hidden lg:flex space-x-8">
                <div className="h-4 w-12 bg-gray-700 rounded animate-pulse"></div>
                <div className="h-4 w-16 bg-gray-700 rounded animate-pulse"></div>
                <div className="h-4 w-20 bg-gray-700 rounded animate-pulse"></div>
                <div className="h-4 w-20 bg-gray-700 rounded animate-pulse"></div>
              </nav>

              {/* Search Bar - Loading */}
              <div className="flex items-center gap-2 sm:gap-4">
                <div className="flex gap-1 sm:gap-2">
                  <div className="w-32 sm:w-48 md:w-64 h-8 bg-gray-800 rounded-md animate-pulse"></div>
                  <div className="w-8 sm:w-10 h-8 bg-gray-700 rounded-md animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section - Loading */}
        <section className="relative min-h-screen flex items-center bg-gray-800 animate-pulse">
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <div className="h-20 bg-gray-700 rounded mb-4 animate-pulse"></div>
              <div className="h-6 bg-gray-700 rounded mb-2 animate-pulse"></div>
              <div className="h-6 bg-gray-700 rounded w-3/4 mb-2 animate-pulse"></div>
              <div className="h-6 bg-gray-700 rounded w-1/2 mb-6 animate-pulse"></div>
              <div className="flex items-center gap-4 mb-8">
                <div className="h-6 w-20 bg-gray-700 rounded animate-pulse"></div>
                <div className="h-6 w-16 bg-gray-700 rounded animate-pulse"></div>
                <div className="h-6 w-20 bg-gray-700 rounded animate-pulse"></div>
              </div>
              <div className="flex gap-4">
                <div className="h-12 w-32 bg-gray-600 rounded-lg animate-pulse"></div>
                <div className="h-12 w-32 bg-gray-700 rounded-lg animate-pulse"></div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: Trending Now - Loading */}
        <section className="bg-gray-900 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-8">
              <span className="text-8xl font-black text-gray-800 leading-none animate-pulse">
                1
              </span>
              <div className="h-10 w-60 bg-gray-800 rounded animate-pulse"></div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-gray-800 rounded-lg overflow-hidden animate-pulse"
                >
                  <div className="aspect-[2/3] bg-gray-700"></div>
                  <div className="p-4">
                    <div className="h-5 bg-gray-700 rounded mb-2"></div>
                    <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-700 rounded w-1/2 mb-3"></div>
                    <div className="h-3 bg-gray-700 rounded mb-3"></div>
                    <div className="flex gap-1 mb-3">
                      <div className="h-5 w-12 bg-gray-700 rounded-full"></div>
                      <div className="h-5 w-12 bg-gray-700 rounded-full"></div>
                    </div>
                    <div className="h-8 bg-gray-700 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: Popular Movies - Loading */}
        <section className="bg-gray-900 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-8">
              <span className="text-8xl font-black text-gray-800 leading-none animate-pulse">
                2
              </span>
              <div className="h-10 w-72 bg-gray-800 rounded animate-pulse"></div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-gray-800 rounded-lg overflow-hidden animate-pulse"
                >
                  <div className="aspect-[2/3] bg-gray-700"></div>
                  <div className="p-4">
                    <div className="h-5 bg-gray-700 rounded mb-2"></div>
                    <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-700 rounded w-1/2 mb-3"></div>
                    <div className="h-3 bg-gray-700 rounded mb-3"></div>
                    <div className="flex gap-1 mb-3">
                      <div className="h-5 w-12 bg-gray-700 rounded-full"></div>
                      <div className="h-5 w-12 bg-gray-700 rounded-full"></div>
                    </div>
                    <div className="h-8 bg-gray-700 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3: New Releases - Loading */}
        <section className="bg-gray-900 py-16 pb-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-8">
              <span className="text-8xl font-black text-gray-800 leading-none animate-pulse">
                3
              </span>
              <div className="h-10 w-64 bg-gray-800 rounded animate-pulse"></div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-gray-800 rounded-lg overflow-hidden animate-pulse h-80"
                >
                  <div className="aspect-[2/3] bg-gray-700"></div>
                  <div className="p-3 h-20 flex flex-col justify-between">
                    <div className="h-4 bg-gray-700 rounded"></div>
                    <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  const currentFeaturedMovie =
    featuredMovies.length > 0
      ? featuredMovies[currentSlide] || featuredMovies[0]
      : null;

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header with Search */}
      <header className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/80 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-white">
                Stories in Motion
              </h1>
            </div>

            {/* Navigation */}
            <nav className="hidden lg:flex space-x-8">
              <a
                href="#"
                className="text-white hover:text-gray-300 font-medium"
              >
                Home
              </a>
              <a
                href="#"
                className="text-white hover:text-gray-300 font-medium"
              >
                Movies
              </a>
              <a
                href="#"
                className="text-white hover:text-gray-300 font-medium"
              >
                TV Shows
              </a>
              <a
                href="#"
                className="text-white hover:text-gray-300 font-medium"
              >
                Watchlist
              </a>
            </nav>

            {/* Search Bar */}
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="flex gap-1 sm:gap-2">
                <div className="relative">
                  <Search className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={handleInputChange}
                    onKeyPress={handleKeyPress}
                    className="w-32 sm:w-48 md:w-64 pl-7 sm:pl-9 pr-2 sm:pr-4 py-2 rounded-md bg-gray-800/80 border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-white placeholder-gray-400 text-xs sm:text-sm"
                  />
                </div>
                <button
                  onClick={handleSearch}
                  disabled={searching || searchTerm.length < 3}
                  className="px-2 sm:px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-md transition-colors duration-200 font-medium flex items-center gap-1"
                >
                  {searching ? (
                    <Loader className="animate-spin h-4 w-4" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      {!isSearchMode &&
        (featuredMovies.length > 0 ? (
          <section className="relative min-h-screen flex items-center overflow-hidden">
            {/* Carousel Slides */}
            <div className="absolute inset-0">
              <div
                className="flex transition-transform duration-500 ease-in-out h-full"
                style={{ transform: `translateX(-${currentSlide * 100}%)` }}
              >
                {featuredMovies.map((movie, index) => (
                  <div
                    key={movie.id}
                    className="w-full h-full flex-shrink-0 relative"
                  >
                    {movie.posterLarge ? (
                      <img
                        src={movie.posterLarge}
                        alt={movie.title}
                        className="w-full h-full object-cover"
                      />
                    ) : movie.image_url || movie.poster ? (
                      <img
                        src={movie.image_url || movie.poster}
                        alt={movie.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                        <Film className="h-32 w-32 text-gray-600" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>

            {/* Navigation Arrows */}
            <button
              onClick={prevSlide}
              className="absolute left-2 sm:left-4 top-1/2 transform -translate-y-1/2 z-20 bg-black/50 hover:bg-black/70 text-white p-2 sm:p-3 rounded-full transition-colors"
            >
              <ChevronLeft className="h-4 w-4 sm:h-6 sm:w-6" />
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-2 sm:right-4 top-1/2 transform -translate-y-1/2 z-20 bg-black/50 hover:bg-black/70 text-white p-2 sm:p-3 rounded-full transition-colors"
            >
              <ChevronRight className="h-4 w-4 sm:h-6 sm:w-6" />
            </button>

            {/* Content */}
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl">
                <h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-7xl font-bold text-white mb-2 sm:mb-4">
                  {currentFeaturedMovie.title}
                </h2>
                {currentFeaturedMovie.plot_overview && (
                  <p className="text-sm sm:text-base lg:text-lg text-gray-200 mb-4 sm:mb-6 leading-relaxed">
                    {currentFeaturedMovie.plot_overview.length > 150
                      ? currentFeaturedMovie.plot_overview.substring(0, 150) + "..."
                      : currentFeaturedMovie.plot_overview}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-4 sm:mb-8">
                  {currentFeaturedMovie.imdb_rating && (
                    <span className="flex items-center gap-1 sm:gap-2 text-white">
                      <Star className="h-4 w-4 sm:h-5 sm:w-5 fill-yellow-400 text-yellow-400" />
                      <span className="text-lg sm:text-xl font-semibold">
                        {currentFeaturedMovie.imdb_rating}
                      </span>
                    </span>
                  )}
                  {currentFeaturedMovie.year && (
                    <span className="text-gray-300 text-sm sm:text-lg">
                      {currentFeaturedMovie.year}
                    </span>
                  )}
                  {currentFeaturedMovie.runtime_minutes && (
                    <span className="flex items-center gap-1 sm:gap-2 text-gray-300">
                      <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="text-sm sm:text-base">{currentFeaturedMovie.runtime_minutes}m</span>
                    </span>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
                  <Link href={`/movie/${currentFeaturedMovie.id}/watch`}>
                    <button className="w-full sm:w-auto bg-white text-black px-4 sm:px-8 py-2 sm:py-3 rounded-lg font-semibold text-sm sm:text-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                      <Play className="h-4 w-4 sm:h-6 sm:w-6" />
                      Play
                    </button>
                  </Link>
                  <Link href={`/movie/${currentFeaturedMovie.id}`}>
                    <button className="w-full sm:w-auto bg-gray-600/80 text-white px-4 sm:px-8 py-2 sm:py-3 rounded-lg font-semibold text-sm sm:text-lg hover:bg-gray-600 transition-colors flex items-center justify-center gap-2">
                      More Info
                    </button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Carousel Indicators */}
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex gap-2">
              {featuredMovies.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === currentSlide
                      ? "bg-white"
                      : "bg-white/50 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          </section>
        ) : (
          <section className="relative min-h-screen flex items-center bg-gray-800 animate-pulse">
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <div className="w-96 h-20 bg-gray-700 rounded mb-4 mx-auto animate-pulse"></div>
              <div className="w-64 h-6 bg-gray-700 rounded mx-auto animate-pulse"></div>
            </div>
          </section>
        ))}

      {/* Search Results Header */}
      {isSearchMode && (
        <section className="bg-gray-900 pt-20 pb-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-gray-300">
              You searched for:{" "}
              <span className="font-semibold text-white">"{searchTerm}"</span>
            </p>
            {searchResults.length > 0 ? (
              <p className="text-gray-400 text-sm mt-1">
                {searchResults.length} result
                {searchResults.length !== 1 ? "s" : ""} found
              </p>
            ) : (
              <p className="text-gray-400 text-sm mt-1">No results found</p>
            )}
          </div>
        </section>
      )}

      {/* Section 1: Trending Now */}
      <section className={`bg-gray-900 ${isSearchMode ? "py-8" : "py-16"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-3 mb-6 sm:mb-8">
            {!isSearchMode && (
              <span className="text-4xl sm:text-6xl md:text-8xl font-black text-white leading-none">
                1
              </span>
            )}
            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white">
              {isSearchMode ? "Search Results" : "Trending Now"}
            </h2>
          </div>
          {searching ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, index) => (
                <div
                  key={`skeleton-${index}`}
                  className="bg-gray-800 rounded-lg overflow-hidden animate-pulse"
                >
                  <div className="aspect-[2/3] bg-gray-700"></div>
                  <div className="p-3">
                    <div className="h-4 bg-gray-700 rounded mb-2"></div>
                    <div className="h-3 bg-gray-700 rounded w-3/4"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : displayMovies.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {displayMovies
                .slice(0, Math.min(12, displayMovies.length))
                .map((movie) => (
                  <Card key={movie.id} movie={movie} />
                ))}
            </div>
          ) : isSearchMode ? (
            <div className="text-center py-16">
              <div className="text-gray-400 text-lg mb-4">
                <Film className="h-16 w-16 mx-auto mb-4 text-gray-600" />
                No movies found for "{searchTerm}"
              </div>
              <p className="text-gray-500 text-sm">
                Try searching with different keywords or check your spelling
              </p>
            </div>
          ) : null}
        </div>
      </section>

      {/* Section 2: Popular Movies */}
      {!isSearchMode && displayMovies.length > 12 && (
        <section className="bg-gray-900 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 sm:gap-3 mb-6 sm:mb-8">
              <span className="text-4xl sm:text-6xl md:text-8xl font-black text-white leading-none">
                2
              </span>
              <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white">Popular Movies</h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              {displayMovies
                .slice(6, Math.min(18, displayMovies.length))
                .map((movie) => (
                  <Card key={movie.id} movie={movie} />
                ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 3: New Releases */}
      {!isSearchMode && displayMovies.length > 6 && (
        <section className="bg-gray-900 py-16 pb-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 sm:gap-3 mb-6 sm:mb-8">
              <span className="text-4xl sm:text-6xl md:text-8xl font-black text-white leading-none">
                3
              </span>
              <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white">New Releases</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {displayMovies.slice(12, displayMovies.length).map((movie) => (
                <Card key={movie.id} movie={movie} variant="compact" />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
