"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import {
  ArrowLeft,
  Play,
  Plus,
  Share2,
  Star,
  Clock,
  Calendar,
  Film,
  Users,
  Globe,
  Award,
  Loader,
  Copy,
  Facebook,
  Twitter,
  Check,
  X,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";

export default function MovieDetails() {
  const params = useParams();
  const router = useRouter();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAllCast, setShowAllCast] = useState(false);
  const [showAllCrew, setShowAllCrew] = useState(false);
  const [showShareDropdown, setShowShareDropdown] = useState(false);
  const [copiedText, setCopiedText] = useState("");

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/movies/${params.id}`);
        console.log(response);
        setMovie(response.data);
      } catch (error) {
        console.error("Error fetching movie details:", error);
        setError("Failed to load movie details");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchMovieDetails();
    }
  }, [params.id]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showShareDropdown && !event.target.closest(".relative")) {
        setShowShareDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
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
  const shareText = `${movie?.title} - ${
    movie?.plot_overview?.substring(0, 100) || "Amazing movie experience"
  }...`;

  const handleSocialShare = (platform) => {
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(
      `Check out "${movie?.title}" on Stories in Motion!`
    );

    const urls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
    };

    if (urls[platform]) {
      window.open(urls[platform], "_blank", "width=600,height=400");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900">
        <header className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/80 to-transparent">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center gap-4">
                <div className="w-6 h-6 bg-gray-700 rounded animate-pulse"></div>
                <div className="w-48 h-8 bg-gray-700 rounded animate-pulse"></div>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section Skeleton */}
        <section className="relative min-h-screen flex items-center">
          <div className="absolute inset-0 bg-gray-800 animate-pulse"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30"></div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              {/* Poster Skeleton */}
              <div className="lg:col-span-1">
                <div className="w-full max-w-sm mx-auto lg:mx-0">
                  <div className="w-full aspect-[2/3] bg-gray-800 rounded-lg animate-pulse border border-gray-600"></div>
                </div>
              </div>

              {/* Details Skeleton */}
              <div className="lg:col-span-2">
                <div className="w-3/4 h-16 bg-gray-700 rounded mb-4 animate-pulse"></div>
                <div className="w-1/2 h-6 bg-gray-700 rounded mb-4 animate-pulse"></div>

                {/* Stats Skeleton */}
                <div className="flex flex-wrap items-center gap-4 mb-6">
                  <div className="w-20 h-6 bg-gray-700 rounded animate-pulse"></div>
                  <div className="w-16 h-6 bg-gray-700 rounded animate-pulse"></div>
                  <div className="w-24 h-6 bg-gray-700 rounded animate-pulse"></div>
                </div>

                {/* Genres Skeleton */}
                <div className="flex flex-wrap gap-2 mb-6">
                  <div className="w-16 h-8 bg-gray-700 rounded-full animate-pulse"></div>
                  <div className="w-20 h-8 bg-gray-700 rounded-full animate-pulse"></div>
                  <div className="w-18 h-8 bg-gray-700 rounded-full animate-pulse"></div>
                </div>

                {/* Plot Skeleton */}
                <div className="space-y-2 mb-8">
                  <div className="w-full h-4 bg-gray-700 rounded animate-pulse"></div>
                  <div className="w-full h-4 bg-gray-700 rounded animate-pulse"></div>
                  <div className="w-3/4 h-4 bg-gray-700 rounded animate-pulse"></div>
                </div>

                {/* Buttons Skeleton */}
                <div className="flex flex-wrap gap-4 mb-8">
                  <div className="w-40 h-12 bg-gray-700 rounded-lg animate-pulse"></div>
                  <div className="w-48 h-12 bg-gray-700 rounded-lg animate-pulse"></div>
                  <div className="w-24 h-12 bg-gray-700 rounded-lg animate-pulse"></div>
                </div>

                {/* Additional Info Skeleton */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="w-24 h-6 bg-gray-700 rounded mb-2 animate-pulse"></div>
                    <div className="w-32 h-4 bg-gray-700 rounded animate-pulse"></div>
                  </div>
                  <div>
                    <div className="w-20 h-6 bg-gray-700 rounded mb-2 animate-pulse"></div>
                    <div className="w-16 h-4 bg-gray-700 rounded animate-pulse"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Film className="h-16 w-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">
            Movie Not Found
          </h2>
          <p className="text-gray-400 mb-6">
            {error || "The requested movie could not be found."}
          </p>
          <button
            onClick={() => router.back()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/80 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="text-white hover:text-gray-300 transition-colors"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>
              <Link href="/">
                <h1 className="text-2xl font-bold text-white hover:text-gray-300 transition-colors">
                  Stories in Motion
                </h1>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center">
        {/* Background Image */}
        <div className="absolute inset-0">
          {movie.backdrop || movie.posterLarge || movie.poster ? (
            <img
              src={movie.backdrop || movie.posterLarge || movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
              <Film className="h-32 w-32 text-gray-600" />
            </div>
          )}
        </div>

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30"></div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Movie Poster */}
            <div className="lg:col-span-1">
              <div className="w-full max-w-sm mx-auto lg:mx-0">
                {movie.posterLarge || movie.poster ? (
                  <img
                    src={movie.posterLarge || movie.poster}
                    alt={movie.title}
                    className="w-full rounded-lg border border-gray-600"
                  />
                ) : (
                  <div className="w-full aspect-[2/3] bg-gray-800 rounded-lg flex items-center justify-center border border-gray-600">
                    <Film className="h-16 w-16 text-gray-600" />
                  </div>
                )}
              </div>
            </div>

            {/* Movie Details */}
            <div className="lg:col-span-2">
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
                {movie.title}
              </h1>

              {movie.original_title && movie.original_title !== movie.title && (
                <p className="text-xl text-gray-300 mb-4 italic">
                  Original Title: {movie.original_title}
                </p>
              )}

              {/* Movie Stats */}
              <div className="flex flex-wrap items-center gap-4 mb-6">
                {movie.user_rating && (
                  <span className="flex items-center gap-2 text-white">
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    <span className="text-xl font-semibold">
                      {movie.user_rating}
                    </span>
                    <span className="text-gray-400">/10</span>
                  </span>
                )}
                {movie.critic_score && (
                  <span className="flex items-center gap-2 text-white">
                    <Award className="h-5 w-5 text-green-400" />
                    <span className="text-lg font-semibold">
                      {movie.critic_score}%
                    </span>
                    <span className="text-gray-400">Critics</span>
                  </span>
                )}
                {movie.year && (
                  <span className="flex items-center gap-2 text-gray-300">
                    <Calendar className="h-4 w-4" />
                    {movie.year}
                    {movie.end_year &&
                      movie.end_year !== movie.year &&
                      ` - ${movie.end_year}`}
                  </span>
                )}
                {movie.runtime_minutes && (
                  <span className="flex items-center gap-2 text-gray-300">
                    <Clock className="h-4 w-4" />
                    {movie.runtime_minutes}m
                  </span>
                )}
                {movie.type && (
                  <span className="flex items-center gap-2 text-gray-300">
                    <Film className="h-4 w-4" />
                    {movie.type === "tv_series" ? "TV Series" : "Movie"}
                  </span>
                )}
              </div>

              {/* Genres */}
              {movie.genre_names && movie.genre_names.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {movie.genre_names.map((genre, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-700 text-gray-200 text-sm rounded-full border border-gray-600"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              )}

              {/* Plot Overview */}
              {movie.plot_overview && (
                <p className="text-lg text-gray-200 mb-8 leading-relaxed max-w-4xl">
                  {movie.plot_overview}
                </p>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
                <Link className="w-full" href={`/movie/${movie.id}/watch`}>
                  <button className="bg-white w-full text-black px-8 py-3 rounded-lg font-semibold text-lg hover:bg-gray-200 transition-colors flex items-center gap-2">
                    <Play className="h-6 w-6" />
                    Watch Movie
                  </button>
                </Link>
                <button className="bg-gray-600/80 text-white px-8 py-3 rounded-lg font-semibold text-lg hover:bg-gray-600 transition-colors flex items-center gap-2 border border-gray-600">
                  <Plus className="h-6 w-6" />
                  Add to Watchlist
                </button>
                <div className="relative">
                  <button
                    onClick={() => setShowShareDropdown(!showShareDropdown)}
                    className="bg-gray-600/80 w-full text-white px-8 py-3 rounded-lg font-semibold text-lg hover:bg-gray-600 transition-colors flex items-center gap-2 border border-gray-600"
                  >
                    <Share2 className="h-6 w-6" />
                    Share
                  </button>

                  {/* Share Dropdown */}
                  {showShareDropdown && (
                    <div className="absolute top-full mt-2 left-0 right-0 bg-gray-800 rounded-lg border border-gray-600 shadow-xl z-20">
                      <div className="p-4 space-y-3">
                        {/* Quick Actions */}
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => {
                              handleCopy(shareUrl, "url");
                              setShowShareDropdown(false);
                            }}
                            className="flex items-center gap-2 px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors text-sm"
                          >
                            {copiedText === "url" ? (
                              <Check className="h-4 w-4 text-green-400" />
                            ) : (
                              <Copy className="text-white h-4 w-4" />
                            )}
                            <span className="text-white">
                              {copiedText === "url" ? "Copied!" : "Copy Link"}
                            </span>
                          </button>

                          <button
                            onClick={() => {
                              handleCopy(shareText, "text");
                              setShowShareDropdown(false);
                            }}
                            className="flex items-center gap-2 px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors text-sm"
                          >
                            {copiedText === "text" ? (
                              <Check className="h-4 w-4 text-green-400" />
                            ) : (
                              <Copy className="text-white h-4 w-4" />
                            )}
                            <span className="text-white">
                              {copiedText === "text" ? "Copied!" : "Copy Info"}
                            </span>
                          </button>
                        </div>

                        {/* Social Media */}
                        <div className="border-t border-gray-600 pt-3">
                          <p className="text-gray-400 text-xs mb-2">
                            Share on social media
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => {
                                handleSocialShare("facebook");
                                setShowShareDropdown(false);
                              }}
                              className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-md transition-colors text-sm"
                            >
                              <Facebook className="h-4 w-4 text-white" />
                              <span className="text-white">Facebook</span>
                            </button>

                            <button
                              onClick={() => {
                                handleSocialShare("twitter");
                                setShowShareDropdown(false);
                              }}
                              className="flex items-center gap-2 px-3 py-2 bg-sky-500 hover:bg-sky-600 rounded-md transition-colors text-sm"
                            >
                              <Twitter className="h-4 w-4 text-white" />
                              <span className="text-white">Twitter</span>
                            </button>
                          </div>
                        </div>

                        {/* IMDB Link */}
                        {movie.imdb_id && (
                          <div className="border-t border-gray-600 pt-3">
                            <a
                              href={`https://www.imdb.com/title/${movie.imdb_id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setShowShareDropdown(false)}
                              className="flex items-center gap-2 px-3 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-md transition-colors text-sm w-full"
                            >
                              <ExternalLink className="text-white h-4 w-4" />
                              <span className="text-white">View on IMDB</span>
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Networks/Studios */}
                {movie.network_names && movie.network_names.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      {movie.type === "tv_series" ? "Networks" : "Studios"}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {movie.network_names.map((network, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-gray-800 text-gray-300 text-sm rounded border border-gray-600"
                        >
                          {network}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Language */}
                {movie.original_language && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Language
                    </h3>
                    <span className="flex items-center gap-2 text-gray-300">
                      <Globe className="h-4 w-4" />
                      {movie.original_language.toUpperCase()}
                    </span>
                  </div>
                )}

                {/* Release Date */}
                {movie.release_date && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Release Date
                    </h3>
                    <span className="text-gray-300">
                      {new Date(movie.release_date).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                    </span>
                  </div>
                )}

                {/* IMDB ID */}
                {movie.imdb_id && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      IMDB
                    </h3>
                    <a
                      href={`https://www.imdb.com/title/${movie.imdb_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      View on IMDB
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cast & Crew Section */}
      {(movie.cast && movie.cast.length > 0) ||
      (movie.crew && movie.crew.length > 0) ? (
        <section className="bg-gray-900 py-16 border-t border-gray-600">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-8">
              <Users className="h-8 w-8 text-blue-400" />
              <h2 className="text-3xl font-bold text-white">Cast & Crew</h2>
            </div>

            {/* Cast Section */}
            {movie.cast && movie.cast.length > 0 && (
              <div className="mb-12">
                <h3 className="text-2xl font-semibold text-white mb-6">Cast</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
                  {(showAllCast ? movie.cast : movie.cast.slice(0, 16)).map(
                    (actor, index) => (
                      <div key={index} className="text-center">
                        <div className="w-full aspect-square bg-gray-800 rounded-lg mb-3 overflow-hidden border border-gray-600">
                          {actor.headshot ? (
                            <img
                              src={actor.headshot}
                              alt={actor.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Users className="h-8 w-8 text-gray-600" />
                            </div>
                          )}
                        </div>
                        <h4
                          className="text-white font-medium text-sm mb-1 truncate"
                          title={actor.name}
                        >
                          {actor.name}
                        </h4>
                        {actor.character && (
                          <p
                            className="text-gray-400 text-xs truncate"
                            title={actor.character}
                          >
                            {actor.character}
                          </p>
                        )}
                      </div>
                    )
                  )}
                </div>
                {movie.cast.length > 16 && (
                  <div className="text-center mt-6">
                    <button
                      onClick={() => setShowAllCast(!showAllCast)}
                      className="text-blue-400 hover:text-blue-300 font-medium"
                    >
                      {showAllCast
                        ? "Show Less"
                        : `View All Cast (${movie.cast.length})`}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Crew Section */}
            {movie.crew && movie.crew.length > 0 && (
              <div>
                <h3 className="text-2xl font-semibold text-white mb-6">Crew</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {(showAllCrew ? movie.crew : movie.crew.slice(0, 12)).map(
                    (member, index) => (
                      <div
                        key={index}
                        className="bg-gray-800 rounded-lg p-4 border border-gray-600"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
                            {member.headshot ? (
                              <img
                                src={member.headshot}
                                alt={member.name}
                                className="w-full h-full object-cover rounded-full"
                              />
                            ) : (
                              <Users className="h-6 w-6 text-gray-500" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4
                              className="text-white font-medium text-sm truncate"
                              title={member.name}
                            >
                              {member.name}
                            </h4>
                            {member.job && (
                              <p
                                className="text-gray-400 text-xs truncate"
                                title={member.job}
                              >
                                {member.job}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>
                {movie.crew.length > 12 && (
                  <div className="text-center mt-6">
                    <button
                      onClick={() => setShowAllCrew(!showAllCrew)}
                      className="text-blue-400 hover:text-blue-300 font-medium"
                    >
                      {showAllCrew
                        ? "Show Less"
                        : `View All Crew (${movie.crew.length})`}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      ) : null}

      {/* Trailer & Media Section */}
      {movie.trailer && (
        <section className="bg-gray-900 py-16 border-t border-gray-600">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-8">
              <h2 className="text-3xl font-bold text-white">Trailer & Media</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Trailer */}
              <div className="lg:col-span-2">
                <div className="aspect-video w-full">
                  <iframe
                    src={movie.trailer.replace("watch?v=", "embed/")}
                    title={`${movie.title} Trailer`}
                    className="w-full h-full rounded-lg border border-gray-600"
                    allowFullScreen
                  />
                </div>
                <div className="mt-4">
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Official Trailer
                  </h3>
                  <p className="text-gray-400 text-sm">
                    Watch the official trailer for {movie.title}
                  </p>
                </div>
              </div>

              {/* Media Info & Stats */}
              <div className="space-y-6">
                {/* Video Quality Info */}
                <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
                  <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Play className="h-5 w-5 text-blue-400" />
                    Available Quality
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">HD</span>
                      <span className="text-green-400 text-sm">
                        ✓ Available
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">Full HD</span>
                      <span className="text-green-400 text-sm">
                        ✓ Available
                      </span>
                    </div>
                  </div>
                </div>

                {/* Audio Languages */}
                <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
                  <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Globe className="h-5 w-5 text-blue-400" />
                    Audio & Subtitles
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <span className="text-gray-400 text-sm block mb-1">
                        Audio
                      </span>
                      <span className="text-gray-300">
                        {movie.original_language
                          ? movie.original_language.toUpperCase()
                          : "EN"}
                        , English
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 text-sm block mb-1">
                        Subtitles
                      </span>
                      <span className="text-gray-300">Multiple languages</span>
                    </div>
                  </div>
                </div>

                {/* Additional Media */}
                <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
                  <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Film className="h-5 w-5 text-blue-400" />
                    More Media
                  </h4>
                  <div className="space-y-3">
                    <button className="w-full text-left p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors border border-gray-600">
                      <span className="text-white font-medium">
                        Behind the Scenes
                      </span>
                      <p className="text-gray-400 text-sm mt-1">
                        Exclusive footage
                      </p>
                    </button>
                    <button className="w-full text-left p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors border border-gray-600">
                      <span className="text-white font-medium">
                        Cast Interviews
                      </span>
                      <p className="text-gray-400 text-sm mt-1">
                        Meet the stars
                      </p>
                    </button>
                    <button className="w-full text-left p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors border border-gray-600">
                      <span className="text-white font-medium">
                        Photo Gallery
                      </span>
                      <p className="text-gray-400 text-sm mt-1">
                        HD stills & artwork
                      </p>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
