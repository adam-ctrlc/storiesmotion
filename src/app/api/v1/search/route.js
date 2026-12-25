import { applySearchRateLimit } from "@/lib/rate-limit";
import { slimTitle } from "@/lib/catalog";
import { fetchTitleDetails, watchmodeUrl } from "@/lib/watchmode";
import { WATCHMODE } from "@/config";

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
      watchmodeUrl(WATCHMODE.endpoints.autocompleteSearch, {
        search_value: query,
        search_type: WATCHMODE.defaults.searchType,
      }),
      { next: { revalidate: 300 } } // cache identical searches 5m
    );
    const data = await res.json();

    // The autocomplete endpoint does not return a `success` flag — only check
    // for actual results (the old `!data.success` check made every search fail).
    if (!data.results || data.results.length === 0) {
      return Response.json({
        results: [],
        error: data.errorMessage || "No results found",
      });
    }

    // autocomplete results carry an image_url; enrich with full details
    // (poster/backdrop/rating) for consistent cards, falling back to that
    // image_url if a details call fails.
    const searchResults = await Promise.all(
      data.results.slice(0, 10).map((item) => fetchTitleDetails(item).then(slimTitle))
    );

    return Response.json({ results: searchResults });
  } catch (error) {
    console.error("Error searching movies:", error);
    return Response.json({ error: "Failed to search movies" }, { status: 500 });
  }
}
