/**
 * Central configuration: external API URLs, internal API settings, brand,
 * share links and other repeated constants. Import from here instead of
 * hardcoding strings throughout the app.
 *
 * NOTE: this module must stay free of secrets — it is safe to import from
 * client components. The Watchmode API key is injected server-side in
 * `src/lib/watchmode.js` via `watchmodeUrl()`.
 */

// Watchmode (upstream provider)
export const WATCHMODE = {
  baseUrl: "https://api.watchmode.com/v1",
  endpoints: {
    listTitles: "/list-titles",
    autocompleteSearch: "/autocomplete-search",
    titleDetails: (id) => `/title/${id}/details`,
    titleCastCrew: (id) => `/title/${id}/cast-crew`,
  },
  defaults: {
    listId: "most_popular",
    page: "1",
    limit: "50",
    // autocomplete search_type: 1 = titles, 2 = people
    searchType: "1",
  },
  emptyHeadshot: "https://cdn.watchmode.com/profiles/empty_headshot.jpg",
};

// Our internal Next.js API (consumed by the browser via the api client)
export const API = {
  baseUrl: "/api/v1",
  timeoutMs: 30000,
};

// Lets browsers and the CDN reuse successful catalog responses.
export const CACHE_HEADERS = {
  "Cache-Control":
    "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
};

// Brand
export const SITE = {
  name: "StoriesMotion",
};

// Social share link builders
export const SHARE = {
  facebook: (url) => `https://www.facebook.com/sharer/sharer.php?u=${url}`,
  twitter: (url, text) =>
    `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
};

// Streaming services shown in the watch demo dialog. The logos are trademarks of
// their owners (files from Wikimedia Commons) and only point viewers there.
export const STREAMING_SERVICES = [
  { name: "Netflix", logo: "/services/netflix.svg" },
  { name: "Disney+", logo: "/services/disney-plus.svg" },
  { name: "Prime Video", logo: "/services/prime-video.svg" },
];
