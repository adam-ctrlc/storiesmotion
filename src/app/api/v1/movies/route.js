import { applyGeneralRateLimit } from "@/lib/rate-limit";
import { getCatalog } from "@/lib/catalog";
import { CACHE_HEADERS, WATCHMODE } from "@/config";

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

    const { titles, totalPages, totalResults } = await getCatalog({
      page,
      limit,
      listId,
    });

    return Response.json(
      {
        titles,
        page: parseInt(page),
        total_pages: totalPages,
        total_results: totalResults,
        limit: parseInt(limit),
      },
      titles.length > 0 ? { headers: CACHE_HEADERS } : undefined
    );
  } catch (error) {
    console.error("Error fetching movies:", error);
    return Response.json({ error: "Failed to fetch movies" }, { status: 500 });
  }
}
