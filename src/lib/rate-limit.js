const requestCounts = new Map();

function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  return forwarded?.split(",")[0]?.trim() || realIp || "127.0.0.1";
}

function cleanupOldEntries(now, windowMs) {
  for (const [key, data] of requestCounts.entries()) {
    if (now - data.resetTime > windowMs) requestCounts.delete(key);
  }
}

/**
 * Fixed-window per-IP rate limiter. The window starts on the first request and
 * resets cleanly once it elapses — no random behaviour, so a normal burst of
 * searches/navigation isn't spuriously blocked.
 */
export async function applyRateLimit(request, limit = 10, windowMs = 60000) {
  try {
    const clientIp = getClientIp(request);
    const now = Date.now();
    const key = `${clientIp}:${limit}`;

    cleanupOldEntries(now, windowMs);

    const data = requestCounts.get(key);

    // No window yet, or the previous window has fully elapsed → start fresh.
    if (!data || now - data.resetTime > windowMs) {
      requestCounts.set(key, { count: 1, resetTime: now });
      return { success: true };
    }

    if (data.count >= limit) {
      const retryAfter = Math.ceil((data.resetTime + windowMs - now) / 1000);
      return {
        success: false,
        error: "Too many requests. Please try again later.",
        retryAfter: Math.max(retryAfter, 1),
      };
    }

    data.count++;
    return { success: true };
  } catch (error) {
    console.error("Rate limit error:", error);
    // Fail open so a limiter bug never breaks the feature itself.
    return { success: true };
  }
}

export async function applySearchRateLimit(request) {
  return applyRateLimit(request, 30, 60000);
}

export async function applyMovieRateLimit(request) {
  return applyRateLimit(request, 60, 60000);
}

export async function applyGeneralRateLimit(request) {
  return applyRateLimit(request, 60, 60000);
}
