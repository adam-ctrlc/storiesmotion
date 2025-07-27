"use client";

import { Star, Clock, Play, Film } from "lucide-react";
import Link from "next/link";

export default function Card({ movie, variant = "default" }) {
  if (!movie) return null;

  if (variant === "compact") {
    return (
      <Link href={`/movie/${movie.id}`}>
        <div className="bg-gray-800 rounded-lg overflow-hidden cursor-pointer h-80 hover:border-gray-400 transition-colors">
          <div className="aspect-[2/3] bg-gray-700 flex items-center justify-center">
            {movie.image_url || movie.poster ? (
              <img
                src={movie.image_url || movie.poster}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Film className="h-8 w-8 text-gray-500" />
            )}
          </div>
          <div className="p-3 h-20 flex flex-col justify-between">
            <h3 className="font-semibold text-white text-sm line-clamp-2">
              {movie.title}
            </h3>
            <p className="text-gray-400 text-xs">{movie.year}</p>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/movie/${movie.id}`}>
      <div className="bg-gray-800 rounded-lg overflow-hidden cursor-pointer h-[580px] flex flex-col hover:border-gray-400 transition-colors">
        <div className="aspect-[2/3] bg-gray-700 flex items-center justify-center">
          {movie.image_url || movie.poster ? (
            <img
              src={movie.image_url || movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <Film className="h-8 w-8 text-gray-500" />
          )}
        </div>
        <div className="p-4 flex flex-col h-full">
          <div className="flex-grow">
            <h3 className="font-semibold text-white text-lg mb-2 line-clamp-2">
              {movie.title}
            </h3>

            <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
              <span>{movie.year}</span>
              {movie.imdb_rating && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    {movie.imdb_rating}
                  </span>
                </>
              )}
              {movie.runtime_minutes && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {movie.runtime_minutes}m
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-gray-300 mb-3 line-clamp-3">
              {movie.plot_overview
                ? movie.plot_overview.length > 80
                  ? movie.plot_overview.substring(0, 80) + "..."
                  : movie.plot_overview
                : "No description available."}
            </p>

            {movie.genre_names && movie.genre_names.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {movie.genre_names.slice(0, 2).map((genre, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded-full"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}
          </div>

          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors duration-200 font-medium flex items-center justify-center gap-2 mt-2 flex-shrink-0">
            <Play className="hidden lg:block h-4 w-4" />
            View Details
          </button>
        </div>
      </div>
    </Link>
  );
}
