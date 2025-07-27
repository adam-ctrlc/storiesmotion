"use client";

import { createContext, useContext, useState, useEffect } from "react";

const RequestsContext = createContext();

export function useRequests() {
  const context = useContext(RequestsContext);
  if (!context) {
    throw new Error("useRequests must be used within a RequestsProvider");
  }
  return context;
}

export default function RequestsProvider({ children }) {
  const [rateLimitError, setRateLimitError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Function to handle rate limit errors
  const handleRateLimitError = (error, retryAfter = 60) => {
    setRateLimitError({
      message: error,
      retryAfter,
      timestamp: Date.now(),
    });
    setIsModalOpen(true);
  };

  // Function to clear rate limit error
  const clearRateLimitError = () => {
    setRateLimitError(null);
    setIsModalOpen(false);
  };

  // Auto-clear error after retry period
  useEffect(() => {
    if (rateLimitError) {
      const timeout = setTimeout(() => {
        clearRateLimitError();
      }, rateLimitError.retryAfter * 1000);

      return () => clearTimeout(timeout);
    }
  }, [rateLimitError]);

  // Intercept fetch requests to detect rate limiting
  useEffect(() => {
    const originalFetch = window.fetch;

    window.fetch = async (...args) => {
      try {
        const response = await originalFetch(...args);

        // Check if response is rate limited
        if (response.status === 429) {
          const retryAfter = response.headers.get("Retry-After") || "60";
          const data = await response.clone().json();

          if (data.type === "RATE_LIMIT_EXCEEDED") {
            handleRateLimitError(
              data.error || "Too many requests. Please slow down.",
              parseInt(retryAfter)
            );
          }
        }

        return response;
      } catch (error) {
        // Handle network errors
        console.error("Network error:", error);
        throw error;
      }
    };

    // Cleanup function to restore original fetch
    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  const value = {
    rateLimitError,
    isModalOpen,
    handleRateLimitError,
    clearRateLimitError,
    setIsModalOpen,
  };

  return (
    <RequestsContext.Provider value={value}>
      {children}
    </RequestsContext.Provider>
  );
}
