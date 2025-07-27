"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import {
  ArrowLeft,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Settings,
  SkipBack,
  SkipForward,
  Loader,
  Film,
  Share2,
  Copy,
  Facebook,
  Twitter,
  Check,
  X,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";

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
  const [showShareDropdown, setShowShareDropdown] = useState(false);
  const [copiedText, setCopiedText] = useState("");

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

    if (params.id) {
      fetchMovieDetails();
    }
  }, [params.id]);

  useEffect(() => {
    let timeout;
    if (showControls) {
      timeout = setTimeout(() => setShowControls(false), 3000);
    }
    return () => clearTimeout(timeout);
  }, [showControls]);

  // Close dropdown when clicking outside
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

  const handlePlayPause = () => {
    setShowModal(true);
    setShowControls(true);
  };

  const handleMute = () => {
    setIsMuted(!isMuted);
    setShowControls(true);
  };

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
      <div className="min-h-screen bg-black">
        {/* Header Skeleton */}
        <div className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/80 to-transparent">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center gap-4">
              <div className="w-6 h-6 bg-gray-700 rounded animate-pulse"></div>
              <div className="w-48 h-8 bg-gray-700 rounded animate-pulse"></div>
            </div>
            <div className="w-24 h-6 bg-gray-700 rounded animate-pulse"></div>
          </div>
        </div>

        {/* Video Player Container Skeleton */}
        <div className="relative w-full h-screen flex items-center justify-center">
          {/* Background */}
          <div className="absolute inset-0 bg-gray-800 animate-pulse"></div>

          {/* Center Play Button */}
          <div className="relative z-10 text-center">
            <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center mb-6 mx-auto animate-pulse"></div>
            <div className="w-64 h-8 bg-gray-700 rounded mb-2 mx-auto animate-pulse"></div>
            <div className="w-48 h-6 bg-gray-700 rounded mx-auto animate-pulse"></div>
          </div>

          {/* Bottom Controls Skeleton */}
          <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/80 to-transparent">
            <div className="p-6">
              {/* Progress Bar */}
              <div className="w-full bg-gray-600 rounded-full h-1 mb-4 animate-pulse"></div>

              {/* Control Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-gray-700 rounded animate-pulse"></div>
                  <div className="w-6 h-6 bg-gray-700 rounded animate-pulse"></div>
                  <div className="w-6 h-6 bg-gray-700 rounded animate-pulse"></div>
                  <div className="w-6 h-6 bg-gray-700 rounded animate-pulse"></div>
                  <div className="w-20 h-4 bg-gray-700 rounded animate-pulse"></div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-32 h-6 bg-gray-700 rounded animate-pulse"></div>
                  <div className="w-6 h-6 bg-gray-700 rounded animate-pulse"></div>
                  <div className="w-6 h-6 bg-gray-700 rounded animate-pulse"></div>
                  <div className="w-6 h-6 bg-gray-700 rounded animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <Film className="h-16 w-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">
            Movie Not Available
          </h2>
          <p className="text-gray-400 mb-6">
            {error || "The requested movie could not be found."}
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => router.back()}
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors border border-gray-600"
            >
              Go Back
            </button>
            <Link href={`/movie/${params.id}`}>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Movie Details
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Video Player Container */}
      <div
        className="relative w-full h-screen flex items-center justify-center cursor-pointer"
        onClick={() => setShowControls(!showControls)}
        onMouseMove={() => setShowControls(true)}
      >
        {/* Video Placeholder / Background */}
        <div className="absolute inset-0">
          {movie.backdrop || movie.posterLarge || movie.poster ? (
            <img
              src={movie.backdrop || movie.posterLarge || movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover opacity-30"
            />
          ) : (
            <div className="w-full h-full bg-gray-900"></div>
          )}
        </div>

        {/* Video Player Placeholder */}
        <div className="relative z-10 w-full h-full flex items-center justify-center">
          {!isPlaying ? (
            <div className="text-center">
              <button
                onClick={handlePlayPause}
                className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mb-6 mx-auto backdrop-blur-sm border border-gray-600 hover:bg-white/30 transition-colors"
              >
                <Play className="h-12 w-12 text-white ml-1" />
              </button>
              <h2 className="text-2xl font-bold text-white mb-2">
                {movie.title}
              </h2>
              <p className="text-gray-300">Click to start watching</p>
            </div>
          ) : (
            <div className="w-full h-full bg-black flex items-center justify-center">
              <p className="text-white text-xl">Video Player Would Be Here</p>
            </div>
          )}
        </div>

        {/* Top Controls */}
        <div
          className={`absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/80 to-transparent transition-opacity duration-300 ${
            showControls ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="text-white hover:text-gray-300 transition-colors"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>
              <Link href="/">
                <h1 className="text-xl font-bold text-white hover:text-gray-300 transition-colors">
                  Stories in Motion
                </h1>
              </Link>
            </div>
            <Link href={`/movie/${movie.id}`}>
              <button className="text-white hover:text-gray-300 transition-colors text-sm font-medium">
                Movie Details
              </button>
            </Link>
          </div>
        </div>

        {/* Bottom Controls */}
        <div
          className={`absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/80 to-transparent transition-opacity duration-300 ${
            showControls ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="p-6">
            {/* Progress Bar */}
            <div className="w-full bg-gray-600 rounded-full h-1 mb-4">
              <div className="bg-red-600 h-1 rounded-full w-1/4"></div>
            </div>

            {/* Control Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={handlePlayPause}
                  className="text-white hover:text-gray-300 transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="h-8 w-8" />
                  ) : (
                    <Play className="h-8 w-8" />
                  )}
                </button>
                <button className="text-white hover:text-gray-300 transition-colors">
                  <SkipBack className="h-6 w-6" />
                </button>
                <button className="text-white hover:text-gray-300 transition-colors">
                  <SkipForward className="h-6 w-6" />
                </button>
                <button
                  onClick={handleMute}
                  className="text-white hover:text-gray-300 transition-colors"
                >
                  {isMuted ? (
                    <VolumeX className="h-6 w-6" />
                  ) : (
                    <Volume2 className="h-6 w-6" />
                  )}
                </button>
                <div className="text-white text-sm">25:30 / 1:45:20</div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-white hidden lg:block text-lg font-semibold">
                  {movie.title}
                </div>
                <button className="text-white hover:text-gray-300 transition-colors">
                  <Settings className="h-6 w-6" />
                </button>
                <div className="relative">
                  {/* <button
                    onClick={() => {
                      setShowShareDropdown(!showShareDropdown);
                      setShowControls(true);
                    }}
                    className="text-white hover:text-gray-300 transition-colors"
                  >
                    <Share2 className="h-6 w-6" />
                  </button> */}

                  {/* Share Dropdown */}
                  {showShareDropdown && (
                    <div className="absolute top-full mt-2 right-0 bg-gray-800 rounded-lg border border-gray-600 shadow-xl z-50 min-w-[200px]">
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

                        {/* Social Media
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
                          </div> */}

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
                <button className="text-white hover:text-gray-300 transition-colors">
                  <Maximize className="h-6 w-6" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Movie Info Overlay (when paused) */}
        {!isPlaying && showControls && (
          <div className="absolute bottom-24 left-6 right-6 z-20">
            <div className="bg-black/60 backdrop-blur-sm rounded-lg p-6 max-w-md border border-gray-600 ">
              <h3 className="text-xl font-bold text-white mb-2">
                {movie.title}
              </h3>
              {movie.year && <p className="text-gray-300 mb-2">{movie.year}</p>}
              {movie.plot_overview && (
                <p className="text-gray-300 text-sm line-clamp-3">
                  {movie.plot_overview.length > 150
                    ? movie.plot_overview.substring(0, 150) + "..."
                    : movie.plot_overview}
                </p>
              )}
              {movie.genre_names && movie.genre_names.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-3">
                  {movie.genre_names.slice(0, 3).map((genre, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-gray-700 text-gray-200 text-xs rounded border border-gray-600"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Disclaimer Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-8 max-w-md mx-4 border border-gray-600">
              <div className="text-center">
                <Film className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-white mb-4">Notice</h2>
                <p className="text-gray-300 mb-6 leading-relaxed">
                  This is not a movie streaming website. This is a simulation
                  for demonstration purposes only. No actual video content is
                  available for streaming.
                </p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => setShowModal(false)}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors border border-gray-600"
                  >
                    <X className="h-4 w-4 inline mr-2" />
                    Close
                  </button>
                  <Link href={`/movie/${params.id}`}>
                    <button
                      onClick={() => setShowModal(false)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                    >
                      View Details
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
