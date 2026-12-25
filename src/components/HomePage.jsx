"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import Billboard from "@/components/Billboard";
import HoverPreview from "@/components/HoverPreview";
import NoResultsArt from "@/components/NoResultsArt";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { HomeSkeleton, SearchResultsSkeleton } from "@/components/Skeletons";
import { RankedCard, Row, TitleCard } from "@/components/TitleCards";
import TitleModal from "@/components/TitleModal";
import { api } from "@/lib/api";
import { buildRows, isSeries } from "@/lib/titles";
import { useMyList } from "@/lib/use-my-list";

const MIN_SEARCH_LENGTH = 3;

const EMPTY_LIST = [];

function Message({ title, art, children }) {
  return (
    <div
      className={`mx-auto max-w-md px-4 text-center ${art ? "py-10" : "py-28"}`}
    >
      {art}
      <h2 className="text-2xl font-semibold">{title}</h2>
      <div className="pt-2 text-neutral-400">{children}</div>
    </div>
  );
}

/**
 * The popular titles that every row on the page is built from. They normally
 * arrive with the page; the browser asks for them only if the server had none.
 */
function useCatalog(initial) {
  const [titles, setTitles] = useState(initial);
  const [status, setStatus] = useState(initial.length ? "ready" : "loading");

  const load = useCallback(() => {
    setStatus("loading");
    api
      .get("/movies")
      .then(({ data }) => {
        setTitles(data.titles || []);
        setStatus(data.titles?.length ? "ready" : "empty");
      })
      .catch((error) => {
        console.error("Error fetching titles:", error);
        setStatus("empty");
      });
  }, []);

  useEffect(() => {
    if (!initial.length) load();
  }, [initial, load]);
  return { titles, status, reload: load };
}

function useSearch(query) {
  const [result, setResult] = useState({ query: "", titles: [], failed: false });
  const term = query.length >= MIN_SEARCH_LENGTH ? query : "";

  useEffect(() => {
    if (!term) return;
    let active = true;
    api
      .getCached(`/search?q=${encodeURIComponent(term)}`)
      .then(({ data }) => {
        if (active)
          setResult({ query: term, titles: data.results || [], failed: false });
      })
      .catch((error) => {
        console.error("Search error:", error);
        if (active) setResult({ query: term, titles: [], failed: true });
      });
    return () => {
      active = false;
    };
  }, [term]);

  const done = result.query === term;
  return {
    titles: term && done ? result.titles : EMPTY_LIST,
    failed: done && result.failed,
    searching: Boolean(term) && !done,
  };
}

/** Saved titles. Any that are not in the catalog are fetched one by one. */
function useSavedTitles(ids, catalog, enabled) {
  const [fetched, setFetched] = useState({});

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const known = new Set(catalog.map((t) => String(t.id)));
    ids
      .filter((id) => !known.has(id) && !(id in fetched))
      .forEach((id) =>
        api
          .getCached(`/movies/${id}`)
          .then(({ data }) => {
            if (active && data?.title)
              setFetched((all) => ({ ...all, [id]: data }));
          })
          .catch((error) => console.error("Error fetching saved title:", error))
      );
    return () => {
      active = false;
    };
    // `fetched` is only a cache check; re-running on it would refetch in flight.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids, catalog, enabled]);

  return useMemo(() => {
    const byId = new Map(catalog.map((t) => [String(t.id), t]));
    return ids.map((id) => byId.get(id) || fetched[id]).filter(Boolean);
  }, [ids, catalog, fetched]);
}

export default function HomePage({ initialTitles }) {
  const params = useSearchParams();
  const query = (params.get("search") || "").trim();
  const view = params.get("view") || "";
  const openId = params.get("title");

  const { titles, status, reload } = useCatalog(initialTitles);
  const search = useSearch(query);
  const { ids } = useMyList();
  const saved = useSavedTitles(ids, titles, view === "my-list" && status !== "loading");
  const previewRef = useRef(null);

  // The open title lives in the URL, so Back closes it and links can be shared.
  const urlWith = (id) => {
    const next = new URLSearchParams(params);
    if (id) next.set("title", id);
    else next.delete("title");
    const text = next.toString();
    return text ? `/?${text}` : "/";
  };
  // The History API updates the URL without asking the server for the page again.
  const openNow = (title) =>
    window.history[openId ? "replaceState" : "pushState"](
      null,
      "",
      urlWith(title.id)
    );
  const close = () => window.history.replaceState(null, "", urlWith(null));
  // Takes the title out of the URL before the player opens, so Back returns to
  // this page without the pop-up. Keeping the state stops the router redrawing,
  // which would show the page for a moment first.
  const forgetOpen = () =>
    window.history.replaceState(window.history.state, "", urlWith(null));

  // Stays the same between renders, so memoised cards are not redrawn.
  const openRef = useRef(openNow);
  useEffect(() => {
    openRef.current = openNow;
  });
  const open = useCallback((title) => openRef.current(title), []);

  const showPreview = useCallback(
    (title, card) => previewRef.current?.show(title, card),
    []
  );

  const visible = useMemo(() => {
    if (view === "shows") return titles.filter(isSeries);
    if (view === "movies") return titles.filter((t) => !isSeries(t));
    return titles;
  }, [titles, view]);
  const rows = useMemo(() => buildRows(visible), [visible]);

  // The viewer can swap the big title for another of the most popular ones.
  const [featuredId, setFeaturedId] = useState(null);
  const picks = visible.slice(0, 5);
  const featured = picks.find((t) => t.id === featuredId) || picks[0];

  const cardProps = { onOpen: open, onPreview: showPreview };
  const grid = (list) => (
    <div className="title-grid">
      {list.map((title) => (
        <TitleCard key={title.id} title={title} {...cardProps} />
      ))}
    </div>
  );

  let content;
  if (query) {
    content = (
      <main className="gutter min-h-screen pt-20 md:pt-28">
        <h1 className="pb-6 text-xl text-neutral-300 sm:text-2xl">
          Results for <span className="font-semibold text-white">{query}</span>
        </h1>
        {search.searching ? (
          <SearchResultsSkeleton />
        ) : search.titles.length > 0 ? (
          grid(search.titles)
        ) : (
          <Message
            art={<NoResultsArt className="mx-auto mb-8 w-72 sm:w-96" />}
            title={search.failed ? "Search isn't working right now" : "No titles found"}
          >
            {search.failed
              ? "Please try again in a minute."
              : query.length < MIN_SEARCH_LENGTH
              ? `Type at least ${MIN_SEARCH_LENGTH} letters.`
              : "Check the spelling or try a different title."}
          </Message>
        )}
      </main>
    );
  } else if (status === "loading") {
    content = <HomeSkeleton />;
  } else if (view === "my-list") {
    content = (
      <main className="gutter min-h-screen pt-20 md:pt-28">
        <h1 className="pb-6 text-2xl font-semibold sm:text-3xl">My List</h1>
        {ids.length > 0 ? (
          grid(saved)
        ) : (
          <Message title="Your list is empty">
            Select the plus button on any title to save it here.
          </Message>
        )}
      </main>
    );
  } else if (visible.length === 0) {
    content = (
      <main className="min-h-screen pt-28">
        <Message title="Nothing to show right now">
          <p>The catalog came back empty. Check the Watchmode key, then retry.</p>
          <button
            type="button"
            onClick={reload}
            className="mt-6 rounded-full bg-white px-6 py-2.5 font-semibold text-black hover:bg-white/80"
          >
            Try again
          </button>
        </Message>
      </main>
    );
  } else {
    content = (
      <main>
        <Billboard
          title={featured}
          picks={picks}
          onPick={setFeaturedId}
          paused={Boolean(openId)}
          onOpen={open}
        />
        <div className="hero-merge relative z-10 space-y-5 sm:space-y-10 short:space-y-4">
          <Row title={rows[0].title}>
            {rows[0].titles.map((title) => (
              <TitleCard
                key={title.id}
                title={title}
                className="card-width"
                {...cardProps}
              />
            ))}
          </Row>
          <Row
            title={
              view === "shows"
                ? "Top 10 TV Shows"
                : view === "movies"
                ? "Top 10 Movies"
                : "Top 10 Today"
            }
          >
            {visible.slice(0, 10).map((title, i) => (
              <RankedCard
                key={title.id}
                title={title}
                rank={i + 1}
                {...cardProps}
              />
            ))}
          </Row>
          {rows.slice(1).map((row) => (
            <Row key={row.title} title={row.title} offscreen>
              {row.titles.map((title) => (
                <TitleCard
                  key={title.id}
                  title={title}
                  className="card-width"
                  {...cardProps}
                />
              ))}
            </Row>
          ))}
        </div>
      </main>
    );
  }

  const openTitle = [...titles, ...search.titles, ...saved].find(
    (t) => String(t.id) === openId
  );

  return (
    <div className="min-h-screen bg-canvas text-white">
      <SiteHeader searching={search.searching} />
      {content}
      <SiteFooter />
      {!openId && <HoverPreview ref={previewRef} onOpen={open} />}
      {openId && (
        <TitleModal
          id={openId}
          initial={openTitle}
          pool={titles}
          onSelect={open}
          onPlay={forgetOpen}
          onClose={close}
        />
      )}
    </div>
  );
}
