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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
  const shareText = `${movie?.title} - ${movie?.plot_overview?.substring(0, 100) || "Amazing movie experience"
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
    return <div className="min-h-screen bg-[#0a0a0a]" />;
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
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
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-blue-500/30">
      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled
          ? "bg-black/80 backdrop-blur-md border-b border-white/5 py-3"
          : "bg-transparent py-6"
          }`}
      >
        <div className="max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-6">
              <button
                onClick={() => router.back()}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-colors group"
              >
                <ArrowLeft className="h-5 w-5 text-white group-hover:-translate-x-0.5 transition-transform" />
              </button>
              <Link href="/" className="group">
                <h1 className="text-xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 group-hover:from-blue-300 group-hover:to-purple-500 transition-all">
                  Stories<span className="font-light text-white">Motion</span>
                </h1>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-screen w-full overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          {movie.backdrop || movie.posterLarge || movie.poster ? (
            <img
              src={movie.backdrop || movie.posterLarge || movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-900 flex items-center justify-center">
              <Film className="h-32 w-32 text-gray-600" />
            </div>
          )}
          {/* Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
        </div>

        {/* Content */}
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 w-full pt-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
              {/* Movie Details */}
              <div className="lg:col-span-8 space-y-6">
                <div className="flex flex-wrap items-center gap-3 animate-fade-in">
                  {movie.year && (
                    <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded text-sm font-medium">
                      {movie.year}
                    </span>
                  )}
                  {movie.user_rating && (
                    <span className="flex items-center gap-1 text-yellow-400 text-sm font-medium px-3 py-1 bg-black/40 backdrop-blur-md rounded">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {movie.user_rating}
                    </span>
                  )}
                  {movie.runtime_minutes && (
                    <span className="text-gray-300 text-sm flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {movie.runtime_minutes}m
                    </span>
                  )}
                </div>

                <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black text-white leading-none tracking-tight text-shadow-lg">
                  {movie.title}
                </h1>

                {movie.genre_names && movie.genre_names.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {movie.genre_names.map((genre, index) => (
                      <span
                        key={index}
                        className="text-gray-300 text-lg font-light"
                      >
                        {genre}
                        {index < movie.genre_names.length - 1 && <span className="mx-2 text-gray-600">•</span>}
                      </span>
                    ))}
                  </div>
                )}

                {movie.plot_overview && (
                  <p className="text-lg sm:text-xl text-gray-200 leading-relaxed max-w-3xl text-shadow font-light">
                    {movie.plot_overview}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-4">
                  <Link href={`/movie/${movie.id}/watch`}>
                    <button className="bg-white text-black px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-200 transition-all transform hover:scale-105 flex items-center gap-3 shadow-lg shadow-white/10">
                      <Play className="h-6 w-6 fill-current" />
                      Watch Now
                    </button>
                  </Link>
                  <button className="bg-white/10 backdrop-blur-md text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/20 transition-all flex items-center gap-3 border border-white/10">
                    <Plus className="h-6 w-6" />
                    Watchlist
                  </button>
                  <div className="relative">
                    <button
                      onClick={() => setShowShareDropdown(!showShareDropdown)}
                      className="p-4 bg-white/10 backdrop-blur-md rounded-xl hover:bg-white/20 transition-all border border-white/10"
                    >
                      <Share2 className="h-6 w-6" />
                    </button>

                    {/* Share Dropdown */}
                    {showShareDropdown && (
                      <div className="absolute bottom-full mb-4 left-0 bg-[#1a1a1a] rounded-xl border border-white/10 shadow-2xl p-4 w-72 z-50 animate-fade-in">
                        <div className="space-y-3">
                          <button
                            onClick={() => {
                              handleCopy(shareUrl, "url");
                              setShowShareDropdown(false);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-3 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
                          >
                            {copiedText === "url" ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                            <span className="text-sm font-medium">Copy Link</span>
                          </button>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => handleSocialShare("facebook")}
                              className="flex items-center justify-center gap-2 px-4 py-3 bg-[#1877F2] hover:bg-[#1864D9] rounded-lg transition-colors"
                            >
                              <Facebook className="h-4 w-4" />
                              <span className="text-sm font-medium">Facebook</span>
                            </button>
                            <button
                              onClick={() => handleSocialShare("twitter")}
                              className="flex items-center justify-center gap-2 px-4 py-3 bg-[#1DA1F2] hover:bg-[#1A91DA] rounded-lg transition-colors"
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
        </div>
      </section>

      {/* Details Grid */}
      <div className="relative z-20 -mt-32 pb-20 px-4 sm:px-8 lg:px-12 max-w-[1920px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

          {/* Left Column - Poster & Info */}
          <div className="lg:col-span-3 space-y-8">
            <div className="hidden lg:block relative aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl shadow-black/50 border border-white/10 group">
              {movie.posterLarge || movie.poster ? (
                <img
                  src={movie.posterLarge || movie.poster}
                  alt={movie.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                  <Film className="h-16 w-16 text-gray-600" />
                </div>
              )}
            </div>

            <div className="bg-[#111] rounded-2xl p-6 border border-white/5 space-y-6">
              <div>
                <h3 className="text-gray-400 text-sm font-medium mb-2 uppercase tracking-wider">Information</h3>
                <div className="space-y-4">
                  {movie.original_language && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Language</span>
                      <span className="text-white font-medium flex items-center gap-2">
                        <Globe className="h-4 w-4 text-blue-500" />
                        {movie.original_language.toUpperCase()}
                      </span>
                    </div>
                  )}
                  {movie.release_date && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Released</span>
                      <span className="text-white font-medium">
                        {new Date(movie.release_date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  )}
                  {movie.critic_score && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Critic Score</span>
                      <span className="text-green-400 font-bold">{movie.critic_score}%</span>
                    </div>
                  )}
                </div>
              </div>

              {movie.network_names && movie.network_names.length > 0 && (
                <div className="pt-6 border-t border-white/5">
                  <h3 className="text-gray-400 text-sm font-medium mb-3 uppercase tracking-wider">
                    {movie.type === "tv_series" ? "Networks" : "Studios"}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {movie.network_names.map((network, index) => (
                      <span key={index} className="px-3 py-1 bg-white/5 rounded-lg text-sm text-gray-300">
                        {network}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Cast, Crew, Media */}
          <div className="lg:col-span-9 space-y-16">

            {/* Cast Section */}
            {(movie.cast && movie.cast.length > 0) && (
              <section>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    <span className="w-1 h-8 bg-blue-500 rounded-full" />
                    Top Cast
                  </h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                  {(showAllCast ? movie.cast : movie.cast.slice(0, 10)).map((actor, index) => (
                    <div key={index} className="group">
                      <div className="aspect-[3/4] rounded-xl overflow-hidden bg-gray-800 mb-3 relative">
                        {actor.headshot ? (
                          <img
                            src={actor.headshot}
                            alt={actor.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Users className="h-10 w-10 text-gray-600" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <h4 className="font-bold text-white truncate group-hover:text-blue-400 transition-colors">{actor.name}</h4>
                      <p className="text-sm text-gray-400 truncate">{actor.character}</p>
                    </div>
                  ))}
                </div>
                {movie.cast.length > 10 && (
                  <button
                    onClick={() => setShowAllCast(!showAllCast)}
                    className="mt-8 px-6 py-2 bg-white/5 hover:bg-white/10 rounded-full text-sm font-medium transition-colors"
                  >
                    {showAllCast ? "Show Less" : "View All Cast"}
                  </button>
                )}
              </section>
            )}

            {/* Trailer Section */}
            {movie.trailer && (
              <section>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    <span className="w-1 h-8 bg-purple-500 rounded-full" />
                    Media
                  </h2>
                </div>
                <div className="aspect-video w-full rounded-2xl overflow-hidden border border-white/10 bg-black">
                  <iframe
                    src={movie.trailer.replace("watch?v=", "embed/")}
                    title={`${movie.title} Trailer`}
                    className="w-full h-full"
                    allowFullScreen
                  />
                </div>
              </section>
            )}

            {/* Crew Section */}
            {(movie.crew && movie.crew.length > 0) && (
              <section>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    <span className="w-1 h-8 bg-green-500 rounded-full" />
                    Crew
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(showAllCrew ? movie.crew : movie.crew.slice(0, 6)).map((member, index) => (
                    <div key={index} className="flex items-center gap-4 p-4 bg-[#111] rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                      <div className="w-12 h-12 rounded-full bg-gray-800 overflow-hidden flex-shrink-0">
                        {member.headshot ? (
                          <img src={member.headshot} alt={member.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Users className="h-5 w-5 text-gray-600" />
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-sm">{member.name}</h4>
                        <p className="text-xs text-blue-400">{member.job}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
