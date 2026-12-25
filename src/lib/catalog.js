import { WATCHMODE } from "@/config";
import { fetchAllDetails, watchmodeUrl } from "@/lib/watchmode";

// Server only: these calls carry the Watchmode key.

const MAX_TITLES = 24;

/** Keeps the fields the UI reads. Watchmode returns about three times as much. */
export const slimTitle = (t) => ({
  id: t.id,
  title: t.title || t.name,
  type: t.type,
  year: t.year,
  plot_overview: t.plot_overview,
  user_rating: t.user_rating,
  critic_score: t.critic_score,
  runtime_minutes: t.runtime_minutes,
  genre_names: t.genre_names,
  original_language: t.original_language,
  poster: t.poster || t.image_url || null,
  backdrop: t.backdrop || null,
  trailer: t.trailer,
});

/**
 * Popular titles with their details. Both upstream calls are cached (list 1h,
 * details 24h), so pages can call this on every request without using credits.
 */
export async function getCatalog({
  page = WATCHMODE.defaults.page,
  limit = WATCHMODE.defaults.limit,
  listId = WATCHMODE.defaults.listId,
} = {}) {
  const res = await fetch(
    watchmodeUrl(WATCHMODE.endpoints.listTitles, {
      list_id: listId,
      page,
      limit,
    }),
    { next: { revalidate: 3600 } }
  );
  const data = await res.json();
  // The list has no images, so each title is filled in from its details.
  const listed = (data.titles || []).slice(0, MAX_TITLES);
  const titles = (await fetchAllDetails(listed)).map(slimTitle);
  return {
    titles,
    totalPages: data.total_pages || 1,
    totalResults: data.total_results || titles.length,
  };
}

/** The same titles for a page render: an outage gives an empty list, not a crash. */
export async function getCatalogTitles() {
  try {
    return (await getCatalog()).titles;
  } catch (error) {
    console.error("Error loading catalog:", error);
    return [];
  }
}
