"use client";

import { useEffect, useState } from "react";
import { X, Clock, AlertTriangle, Lightbulb } from "lucide-react";
import { useRequests } from "@/app/RequestsProvider";

export default function Modal() {
  const { rateLimitError, isModalOpen, clearRateLimitError } = useRequests();
  const [countdown, setCountdown] = useState(0);

  // Calculate countdown timer
  useEffect(() => {
    if (rateLimitError && isModalOpen) {
      const updateCountdown = () => {
        const now = Date.now();
        const elapsed = Math.floor((now - rateLimitError.timestamp) / 1000);
        const remaining = Math.max(0, rateLimitError.retryAfter - elapsed);
        setCountdown(remaining);
      };

      updateCountdown();
      const interval = setInterval(updateCountdown, 1000);

      return () => clearInterval(interval);
    }
  }, [rateLimitError, isModalOpen]);

  // Auto-close when countdown reaches 0
  useEffect(() => {
    if (countdown === 0 && isModalOpen) {
      const timeout = setTimeout(() => {
        clearRateLimitError();
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [countdown, isModalOpen, clearRateLimitError]);

  // Don't render if modal is not open
  if (!isModalOpen || !rateLimitError) return null;

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg border border-red-600 w-full max-w-md shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-6 w-6 text-red-500" />
            <h3 className="text-xl font-semibold text-white">
              Rate Limit Exceeded
            </h3>
          </div>
          <button
            onClick={clearRateLimitError}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-4">
          {/* Error Message */}
          <div className="bg-red-900/30 border border-red-600/50 rounded-lg p-4">
            <p className="text-red-200 text-sm leading-relaxed">
              {rateLimitError.message}
            </p>
          </div>

          {/* Countdown Timer */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Clock className="h-5 w-5 text-blue-400" />
              <span className="text-gray-300 text-sm">
                Time until you can try again:
              </span>
            </div>
            <div className="text-3xl font-mono font-bold text-white bg-gray-800 rounded-lg p-4 border border-gray-200">
              {formatTime(countdown)}
            </div>
          </div>

          {/* Helpful Tips */}
          <div className="bg-blue-900/30 border border-blue-600/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="h-4 w-4 text-blue-200" />
              <h4 className="text-blue-200 font-medium">
                Tips to avoid rate limits:
              </h4>
            </div>
            <ul className="text-blue-200/80 text-sm space-y-1">
              <li>• Wait between searches and requests</li>
              <li>• Avoid rapid clicking or refreshing</li>
              <li>• Use bookmarks for frequently accessed movies</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={clearRateLimitError}
              className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md transition-colors"
            >
              Dismiss
            </button>
            <button
              onClick={() => {
                clearRateLimitError();
                window.location.reload();
              }}
              disabled={countdown > 0}
              className={`flex-1 px-4 py-2 rounded-md transition-colors ${
                countdown > 0
                  ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              }`}
            >
              {countdown > 0 ? "Wait..." : "Refresh Page"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
