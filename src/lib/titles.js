// Pure helpers for reading Watchmode titles. Shared by every page and card.

export const isSeries = (t) => Boolean(t?.type) && t.type !== "movie";

export const typeLabel = (t) => (isSeries(t) ? "TV Show" : "Movie");

export const formatRating = (t) => {
  const r = Number(t?.user_rating);
  return Number.isFinite(r) && r > 0 ? r.toFixed(1) : null;
};

export const posterOf = (t) => t?.poster || t?.backdrop || t?.image_url || null;

export const backdropOf = (t) =>
  t?.backdrop || t?.poster || t?.image_url || null;

/** Same picture at another width, for hosts that put the width in the URL. */
export const resizeImage = (url, width) =>
  url?.replace(
    /^(https:\/\/image\.tmdb\.org\/t\/p\/)w\d+\//,
    (_, base) => `${base}w${width}/`
  );

export const formatRuntime = (minutes) => {
  const total = Number(minutes);
  if (!Number.isFinite(total) || total <= 0) return null;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return [h && `${h}h`, m && `${m}m`].filter(Boolean).join(" ");
};

export function languageName(code) {
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code);
  } catch {
    return code?.toUpperCase();
  }
}

export const youtubeId = (url) =>
  url?.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/
  )?.[1] ?? null;

const byRating = (a, b) => Number(b.user_rating) - Number(a.user_rating);

/** Titles that share the most genres with `title`, best matches first. */
export function similarTitles(title, pool, count = 9) {
  const genres = new Set(title?.genre_names || []);
  const overlap = (t) =>
    (t.genre_names || []).filter((g) => genres.has(g)).length;
  return pool
    .filter((t) => String(t.id) !== String(title?.id))
    .map((t) => ({ t, score: overlap(t) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ t }) => t);
}

/** Splits one list of titles into themed rows, so no extra API calls are needed. */
export function buildRows(titles) {
  const rows = [{ title: "Trending Now", titles }];

  const acclaimed = titles.filter((t) => Number(t.user_rating) >= 7);
  if (acclaimed.length >= 4) {
    rows.push({ title: "Top Rated", titles: [...acclaimed].sort(byRating) });
  }

  const genres = new Map();
  for (const t of titles) {
    for (const g of t.genre_names || []) {
      genres.set(g, [...(genres.get(g) || []), t]);
    }
  }
  [...genres.entries()]
    .filter(([, list]) => list.length >= 4 && list.length < titles.length)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 6)
    .forEach(([genre, list]) => rows.push({ title: genre, titles: list }));

  return rows;
}
