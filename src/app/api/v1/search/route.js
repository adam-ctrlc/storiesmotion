import { applySearchRateLimit } from "@/lib/rate-limit";

export async function GET(request) {
  const rateLimitResult = await applySearchRateLimit(request);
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
          "X-RateLimit-Limit": "5",
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query) {
      return Response.json({ results: [] });
    }

    const res = await fetch(
      `https://api.watchmode.com/v1/autocomplete-search/?apiKey=${
        process.env.WATCH_MODE_API
      }&search_value=${encodeURIComponent(query)}&search_type=1`
    );
    const data = await res.json();
    console.log("Search data:", data);

    if (!data.success || !data.results || data.results.length === 0) {
      return Response.json({
        results: [],
        error: data.errorMessage || "No results found",
      });
    }

    const searchResults = await Promise.all(
      data.results.slice(0, 10).map(async (item) => {
        try {
          const detailRes = await fetch(
            `https://api.watchmode.com/v1/title/${item.id}/details/?apiKey=${process.env.WATCH_MODE_API}`
          );
          const details = await detailRes.json();
          return details;
        } catch (error) {
          console.error(
            `Error fetching details for search result ${item.id}:`,
            error
          );
          return item;
        }
      })
    );

    return Response.json({ results: searchResults });
  } catch (error) {
    console.error("Error searching movies:", error);
    return Response.json({ error: "Failed to search movies" }, { status: 500 });
  }
}
