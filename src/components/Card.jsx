"use client";

import { Star, Clock, Play, Film, Info } from "lucide-react";
import Link from "next/link";

export default function Card({ movie, variant = "default" }) {
  if (!movie) return null;

  if (variant === "compact") {
    return (
      <Link href={`/movie/${movie.id}`}>
        <div className="group relative bg-gray-900 rounded-xl overflow-hidden cursor-pointer h-64 sm:h-80 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-black/50 hover:z-10">
          <div className="absolute inset-0">
            {movie.image_url || movie.poster ? (
              <img
                src={movie.image_url || movie.poster}
                alt={movie.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            ) : (
              <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                <Film className="h-8 w-8 text-gray-600" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-300" />
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            <h3 className="font-bold text-white text-sm sm:text-base line-clamp-2 mb-1 text-shadow">
              {movie.title}
            </h3>
            <div className="flex items-center justify-between text-xs text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75">
              <span>{movie.year}</span>
              {movie.imdb_rating && (
                <span className="flex items-center gap-1 text-yellow-400">
                  <Star className="h-3 w-3 fill-current" />
                  {movie.imdb_rating}
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/movie/${movie.id}`}>
      <div className="group relative bg-gray-900 rounded-xl overflow-hidden cursor-pointer h-[400px] sm:h-[500px] transition-all duration-300 hover:shadow-2xl hover:shadow-blue-900/20 hover:-translate-y-2">
        {/* Image Container */}
        <div className="absolute inset-0">
          {movie.image_url || movie.poster ? (
            <img
              src={movie.image_url || movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
              <Film className="h-12 w-12 text-gray-600" />
            </div>
          )}
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />
        </div>

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col justify-end h-full">
          <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            <h3 className="font-bold text-white text-xl mb-2 line-clamp-2 text-shadow-lg group-hover:text-blue-400 transition-colors">
              {movie.title}
            </h3>

            <div className="flex items-center gap-3 text-sm text-gray-300 mb-3">
              <span className="bg-white/10 px-2 py-0.5 rounded text-xs backdrop-blur-sm">{movie.year}</span>
              {movie.imdb_rating && (
                <span className="flex items-center gap-1 text-yellow-400 font-medium">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {movie.imdb_rating}
                </span>
              )}
              {movie.runtime_minutes && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {movie.runtime_minutes}m
                </span>
              )}
            </div>

            <p className="text-sm text-gray-300 mb-4 line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100 h-0 group-hover:h-auto overflow-hidden">
              {movie.plot_overview || "No description available."}
            </p>

            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-150 translate-y-4 group-hover:translate-y-0">
              <button className="flex-1 bg-white text-black py-2 rounded-lg font-semibold text-sm hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                <Play className="h-4 w-4 fill-current" /> Play
              </button>
              <button className="p-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors backdrop-blur-sm">
                <Info className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
