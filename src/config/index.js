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

// Streaming services shown in the watch demo modal
export const STREAMING_SERVICES = [
  { name: "Netflix", color: "#E50914" },
  { name: "Disney+", color: "#0063e5" },
  { name: "Prime Video", color: "#00A8E1" },
];
