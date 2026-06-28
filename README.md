# StoriesMotion

A movie and TV discovery and streaming UI built with the Next.js App Router and the Watchmode API.

Browse popular titles, search, view rich detail pages with cast, crew, and an autoplaying muted trailer, and open a demo player. Built with React 19, Tailwind CSS, and lucide icons.

## Features

- Home page with a featured hero carousel and horizontally scrolling rows (Top 10, Trending, Top Rated) with Movies and Series toggles
- Live search backed by the Watchmode autocomplete API, with the query reflected in the URL (`?search=`) so results are shareable and survive a refresh
- Movie and TV detail pages with a metadata strip, cast and crew, recommendations, and an autoplaying muted YouTube trailer as the cover
- Demo watch player with custom controls (play, seek, mute, fullscreen). No real video is streamed
- Persistent watchlist stored in the browser via localStorage
- Skeleton loading states and route level `loading.jsx` files for fast perceived navigation
- A native fetch API client with timeouts, plus server side response caching for snappy navigation

## Tech stack

- Next.js 15 (App Router) and React 19
- Tailwind CSS v4
- lucide-react icons
- Watchmode API for catalog data
- pnpm

## Getting started

### Prerequisites

- Node.js 20 or newer
- pnpm
- A Watchmode API key from https://api.watchmode.com

### Setup

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create a `.env` file in the project root and add your Watchmode key:

   ```bash
   WATCH_MODE_API=your_watchmode_api_key
   ```

3. Start the dev server:

   ```bash
   pnpm dev
   ```

   The app runs at http://localhost:3000.

## Scripts

- `pnpm dev` starts the dev server (Turbopack)
- `pnpm build` creates a production build
- `pnpm start` runs the production server
- `pnpm lint` runs ESLint

## Environment variables

- `WATCH_MODE_API` (required): API key for the Watchmode API.

The key is only ever used on the server inside the API routes. It is never exposed to the browser. `.env` is gitignored.

## Project structure

```
src/
  app/
    api/v1/
      movies/route.js          List popular titles, enriched with details
      movies/[id]/route.js     Single title details plus cast and crew
      search/route.js          Autocomplete search, enriched with details
    movie/[id]/
      page.jsx                 Detail page
      watch/page.jsx           Demo player
      loading.jsx              Route skeletons
    page.jsx                   Home page
    layout.jsx                 Root layout
    loading.jsx                Home skeleton
    globals.css                Global styles and custom scrollbar
  components/Skeletons.jsx     Loading skeletons
  config/index.js              Central config (API URLs, brand, share links)
  lib/
    api.js                     Browser fetch client
    watchmode.js               Watchmode URL builder and detail enrichment
    rate-limit.js              Per IP rate limiting for the API routes
```

## API routes

All routes live under `/api/v1` and proxy the Watchmode API so the key stays on the server. Upstream responses are cached, and each route applies a per IP rate limit.

- `GET /api/v1/movies` returns popular titles enriched with poster, backdrop, and rating
- `GET /api/v1/movies/[id]` returns a single title with cast and crew
- `GET /api/v1/search?q=term` returns search results

## Notes

The watch page is a demo. It shows a notice and does not stream real video. Please watch titles legally on their official services.

Catalog data is provided by the Watchmode API.
