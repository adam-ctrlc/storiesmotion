const requestCounts = new Map();

function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  return forwarded?.split(",")[0] || realIp || "127.0.0.1";
}

function cleanupOldEntries() {
  const now = Date.now();
  const oneMinute = 60 * 1000;

  for (const [key, data] of requestCounts.entries()) {
    if (now - data.resetTime > oneMinute) {
      requestCounts.delete(key);
    }
  }
}

export async function applyRateLimit(request, limit = 10, windowMs = 60000) {
  try {
    const clientIp = getClientIp(request);
    const now = Date.now();
    const key = `${clientIp}:${limit}`;

    let requestData = requestCounts.get(key);

    if (Math.random() < 0.1) {
      if (Math.random() < 0.1) {
        cleanupOldEntries();
      }

      requestData = {
        count: 1,
        resetTime: now,
      };
      requestCounts.set(key, requestData);
      return { success: true };
    }

    if (requestData && requestData.count >= limit) {
      const retryAfter = Math.ceil(
        (requestData.resetTime + windowMs - now) / 1000
      );
      return {
        success: false,
        error: "Too many requests. Please try again later.",
        retryAfter: Math.max(retryAfter, 1),
      };
    }

    if (requestData) {
      requestData.count++;
    } else {
      requestData = {
        count: 1,
        resetTime: now,
      };
    }
    requestCounts.set(key, requestData);

    return { success: true };
  } catch (error) {
    console.error("Rate limit error:", error);
    return {
      success: false,
      error: "Rate limiting error occurred.",
      retryAfter: 60,
    };
  }
}

export async function applySearchRateLimit(request) {
  return applyRateLimit(request, 5, 60000);
}

export async function applyMovieRateLimit(request) {
  return applyRateLimit(request, 15, 60000);
}

export async function applyGeneralRateLimit(request) {
  return applyRateLimit(request, 10, 60000);
}
