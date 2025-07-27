import { applyGeneralRateLimit } from "@/lib/rate-limit";

export async function GET(request) {
  const rateLimitResult = await applyGeneralRateLimit(request);
  if (!rateLimitResult.success) {
    return Response.json(
      {
        error: rateLimitResult.error,
        type: "RATE_LIMIT_EXCEEDED",
        retryAfter: rateLimitResult.retryAfter,
      },
      {
        status: 429,
        headers: {
          "Retry-After": rateLimitResult.retryAfter.toString(),
          "X-RateLimit-Limit": "10",
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get("page") || "1";
    const limit = searchParams.get("limit") || "50";
    const listId = searchParams.get("list_id") || "most_popular";

    const res = await fetch(
      `https://api.watchmode.com/v1/list-titles?apiKey=${process.env.WATCH_MODE_API}&list_id=${listId}&page=${page}&limit=${limit}`
    );
    const data = await res.json();
    console.log("Initial data:", data);

    const detailLimit = Math.min(data.titles?.length || 0, 20);
    const moviesWithDetails = await Promise.all(
      (data.titles || []).slice(0, detailLimit).map(async (movie) => {
        try {
          const detailUrl = `https://api.watchmode.com/v1/title/${movie.id}/details/?apiKey=${process.env.WATCH_MODE_API}`;
          console.log(`Fetching details from: ${detailUrl}`);

          const detailRes = await fetch(detailUrl, {
            method: "GET",
            headers: {
              Accept: "application/json",
              "User-Agent": "MovieApp/1.0",
            },
          });

          console.log(`Response status for ${movie.id}: ${detailRes.status}`);

          if (!detailRes.ok) {
            console.log(
              `Response not OK for ${movie.id}:`,
              detailRes.statusText
            );
            return movie;
          }

          const details = await detailRes.json();
          console.log(`Details for ${movie.title}:`, details);
          return details;
        } catch (error) {
          console.error(`Error fetching details for movie ${movie.id}:`, error);
          return movie;
        }
      })
    );

    return Response.json({
      titles: moviesWithDetails,
      page: parseInt(page),
      total_pages: data.total_pages || 1,
      total_results: data.total_results || moviesWithDetails.length,
      limit: parseInt(limit),
    });
  } catch (error) {
    console.error("Error fetching movies:", error);
    return Response.json({ error: "Failed to fetch movies" }, { status: 500 });
  }
}
