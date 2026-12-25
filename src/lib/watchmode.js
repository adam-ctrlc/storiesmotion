import { WATCHMODE } from "@/config";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Build a fully-qualified Watchmode URL for `path`, injecting the server-side
 * API key plus any extra query params. Keeps the secret out of the shared
 * config module.
 */
export function watchmodeUrl(path, params = {}) {
  const url = new URL(`${WATCHMODE.baseUrl}${path}`);
  url.searchParams.set("apiKey", process.env.WATCH_MODE_API);
  for (const [key, value] of Object.entries(params)) {
    if (value != null) url.searchParams.set(key, value);
  }
  return url.toString();
}

/**
 * Fetch full title details (poster, backdrop, ratings, genres, …) for a bare
 * list/search item. The Watchmode list and autocomplete endpoints don't return
 * images, so each title must be enriched via its details endpoint.
 *
 * A title that gets rate-limited (429) or hits a transient 5xx is retried
 * instead of falling back to an image-less item.
 * Responses are also cached (revalidate), so repeated loads are instant.
 */
export async function fetchTitleDetails(title, retries = 2) {
  const url = watchmodeUrl(WATCHMODE.endpoints.titleDetails(title.id));

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 86400 }, // title details are stable — cache 24h
    });

    if (!res.ok) {
      if (retries > 0 && (res.status === 429 || res.status >= 500)) {
        await sleep(500);
        return fetchTitleDetails(title, retries - 1);
      }
      return title;
    }

    const details = await res.json();
    return {
      ...title,
      ...details,
      poster: details.poster || title.poster || title.image_url || null,
      backdrop: details.backdrop || title.backdrop || title.image_url || null,
    };
  } catch (error) {
    if (retries > 0) {
      await sleep(500);
      return fetchTitleDetails(title, retries - 1);
    }
    return title;
  }
}

// Watchmode turns some requests away when a whole page of titles asks at once.
const DETAILS_AT_ONCE = 6;

/** Full details for a list of titles, a few at a time, in the same order. */
export async function fetchAllDetails(titles) {
  const results = [];
  let next = 0;
  const worker = async () => {
    while (next < titles.length) {
      const i = next++;
      results[i] = await fetchTitleDetails(titles[i]);
    }
  };
  await Promise.all(Array.from({ length: DETAILS_AT_ONCE }, worker));
  return results;
}
