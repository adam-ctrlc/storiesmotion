import { applyGeneralRateLimit } from "@/lib/rate-limit";
import { fetchTitleDetails, watchmodeUrl } from "@/lib/watchmode";
import { WATCHMODE } from "@/config";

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
    const page = searchParams.get("page") || WATCHMODE.defaults.page;
    const limit = searchParams.get("limit") || WATCHMODE.defaults.limit;
    const listId = searchParams.get("list_id") || WATCHMODE.defaults.listId;

    const res = await fetch(
      watchmodeUrl(WATCHMODE.endpoints.listTitles, {
        list_id: listId,
        page,
        limit,
      }),
      { next: { revalidate: 3600 } } // popular list — cache 1h
    );
    const data = await res.json();

    // list-titles returns no images — enrich each title with its details
    // (poster/backdrop/rating) using bounded concurrency + retries so a
    // transient failure doesn't leave a card without a picture.
    const detailLimit = Math.min(data.titles?.length || 0, 24);
    const moviesWithDetails = await Promise.all(
      (data.titles || []).slice(0, detailLimit).map((title) =>
        fetchTitleDetails(title)
      )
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
