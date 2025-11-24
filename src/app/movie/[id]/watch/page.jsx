"use client";

import { useEffect, useState, useRef } from "react";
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
  Film,
  X,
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
  const [progress, setProgress] = useState(0);
  const controlsTimeoutRef = useRef(null);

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
    const handleMouseMove = () => {
      setShowControls(true);
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      controlsTimeoutRef.current = setTimeout(() => {
        if (isPlaying) {
          setShowControls(false);
        }
      }, 3000);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPlaying]);

  const handlePlayPause = () => {
    if (!isPlaying) {
      setShowModal(true);
    } else {
      setIsPlaying(false);
    }
  };

  const handleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleProgressClick = (e) => {
    const progressBar = e.currentTarget;
    const clickPosition = e.nativeEvent.offsetX;
    const progressBarWidth = progressBar.offsetWidth;
    const newProgress = (clickPosition / progressBarWidth) * 100;
    setProgress(newProgress);
  };

  if (loading) {
    return <div className="min-h-screen bg-black" />;
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <Film className="h-12 w-12 sm:h-16 sm:w-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
            Movie Not Available
          </h2>
          <p className="text-gray-400 mb-6 text-sm sm:text-base">
            {error || "The requested movie could not be found."}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <button
              onClick={() => router.back()}
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-colors border border-gray-600 text-sm sm:text-base"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black overflow-hidden group">
      {/* Video Player Container */}
      <div className="relative w-full h-screen flex items-center justify-center bg-black">

        {/* Background / Video Placeholder */}
        <div className="absolute inset-0">
          {movie.backdrop || movie.posterLarge || movie.poster ? (
            <img
              src={movie.backdrop || movie.posterLarge || movie.poster}
              alt={movie.title}
              className={`w-full h-full object-cover transition-opacity duration-700 ${isPlaying ? "opacity-20" : "opacity-40"}`}
            />
          ) : (
            <div className="w-full h-full bg-gray-900" />
          )}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
        </div>

        {/* Play Button (Centered) */}
        {!isPlaying && (
          <button
            onClick={handlePlayPause}
            className="relative z-20 group/play"
          >
            <div className="w-24 h-24 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center transition-all duration-300 group-hover/play:scale-110 group-hover/play:bg-white/20">
              <Play className="h-10 w-10 text-white fill-white ml-1" />
            </div>
            <p className="text-white text-center mt-4 font-medium opacity-0 group-hover/play:opacity-100 transition-opacity duration-300">Play Movie</p>
          </button>
        )}

        {/* Controls Overlay */}
        <div
          className={`absolute inset-0 z-30 flex flex-col justify-between transition-opacity duration-500 ${showControls ? "opacity-100" : "opacity-0 cursor-none"
            }`}
        >
          {/* Top Bar */}
          <div className="p-6 bg-gradient-to-b from-black/90 to-transparent">
            <div className="flex items-center justify-between max-w-[1920px] mx-auto w-full">
              <button
                onClick={() => router.back()}
                className="p-2 rounded-full hover:bg-white/10 transition-colors group"
              >
                <ArrowLeft className="h-6 w-6 text-white group-hover:-translate-x-1 transition-transform" />
              </button>

              <div className="text-center">
                <h1 className="text-white font-bold text-lg tracking-wide">{movie.title}</h1>
                {movie.year && <p className="text-gray-400 text-xs">{movie.year}</p>}
              </div>

              <div className="w-10" /> {/* Spacer for alignment */}
            </div>
          </div>

          {/* Bottom Controls */}
          <div className="p-6 pb-8 bg-gradient-to-t from-black/90 via-black/60 to-transparent">
            <div className="max-w-[1920px] mx-auto w-full space-y-4">

              {/* Progress Bar */}
              <div
                className="group/progress relative h-1.5 bg-white/20 rounded-full cursor-pointer"
                onClick={handleProgressClick}
              >
                <div
                  className="absolute top-0 left-0 h-full bg-blue-500 rounded-full"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover/progress:opacity-100 transition-opacity shadow-lg scale-0 group-hover/progress:scale-100 duration-200" />
                </div>
                <div className="absolute top-0 left-0 h-full w-full hover:bg-white/10 transition-colors rounded-full" />
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <button onClick={handlePlayPause} className="text-white hover:text-blue-400 transition-colors">
                    {isPlaying ? <Pause className="h-8 w-8 fill-current" /> : <Play className="h-8 w-8 fill-current" />}
                  </button>

                  <div className="flex items-center gap-4 text-white/80">
                    <button className="hover:text-white transition-colors">
                      <SkipBack className="h-6 w-6" />
                    </button>
                    <button className="hover:text-white transition-colors">
                      <SkipForward className="h-6 w-6" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3 group/volume">
                    <button onClick={handleMute} className="text-white hover:text-white/80 transition-colors">
                      {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                    </button>
                    <div className="w-0 overflow-hidden group-hover/volume:w-24 transition-all duration-300">
                      <div className="h-1 bg-white/30 rounded-full w-20 ml-2 cursor-pointer">
                        <div className="h-full bg-white rounded-full w-2/3" />
                      </div>
                    </div>
                  </div>

                  <span className="text-sm font-medium text-gray-300 tabular-nums">
                    24:15 / 1:45:30
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <button className="text-white/80 hover:text-white transition-colors p-2">
                    <Settings className="h-6 w-6" />
                  </button>
                  <button className="text-white/80 hover:text-white transition-colors p-2">
                    <Maximize className="h-6 w-6" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Disclaimer Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-[#1a1a1a] rounded-2xl p-6 sm:p-8 max-w-md mx-auto border border-white/10 w-full shadow-2xl transform scale-100 animate-in fade-in zoom-in duration-200">
              <div className="text-center">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Film className="h-8 w-8 text-red-500" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-4">
                  Demo Only
                </h2>
                <p className="text-gray-300 mb-6 leading-relaxed">
                  This is a portfolio project for demonstration purposes only. No actual video content is available here.
                </p>
                <div className="bg-white/5 rounded-xl p-4 mb-8 border border-white/5">
                  <p className="text-sm text-gray-400 mb-2">Please watch legally on:</p>
                  <div className="flex flex-wrap justify-center gap-3 text-sm font-medium text-white">
                    <span className="px-3 py-1 bg-[#E50914] rounded-md">Netflix</span>
                    <span className="px-3 py-1 bg-[#0063e5] rounded-md">Disney+</span>
                    <span className="px-3 py-1 bg-[#00A8E1] rounded-md">Prime Video</span>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setIsPlaying(true);
                    }}
                    className="bg-white text-black px-6 py-3 rounded-xl font-bold hover:bg-gray-200 transition-colors w-full"
                  >
                    I Understand, Continue Demo
                  </button>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-gray-400 hover:text-white py-2 transition-colors text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
