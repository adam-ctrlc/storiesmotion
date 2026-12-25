"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Bookmark, Film, House, Loader, Search, Tv, X } from "lucide-react";
import { SITE } from "@/config";

const LINKS = [
  { label: "Home", view: "", icon: House },
  { label: "TV Shows", view: "shows", icon: Tv },
  { label: "Movies", view: "movies", icon: Film },
  { label: "My List", view: "my-list", icon: Bookmark },
];

const hrefFor = (view) => (view ? `/?view=${view}` : "/");

/**
 * Goes to one of the home page's views. When already there it only updates the
 * URL, so the view changes at once instead of waiting for the server.
 */
function useHomeNavigation() {
  const router = useRouter();
  const onHome = usePathname() === "/";

  const go = (href) => {
    if (!onHome) return router.push(href);
    window.history.pushState(null, "", href);
    window.scrollTo(0, 0);
  };
  const linkTo = (href) => ({
    href,
    onNavigate: (event) => {
      if (!onHome) return;
      event.preventDefault();
      go(href);
    },
  });
  return { go, linkTo };
}

function SearchBox({ query, searching }) {
  const { go } = useHomeNavigation();
  const inputRef = useRef(null);
  const [term, setTerm] = useState(query);
  const [open, setOpen] = useState(Boolean(query));
  const [lastQuery, setLastQuery] = useState(query);

  // Follow the URL when it changes (back button, clicking the logo).
  if (lastQuery !== query) {
    setLastQuery(query);
    setTerm(query);
    setOpen(Boolean(query));
  }

  const submit = (event) => {
    event.preventDefault();
    const value = term.trim();
    if (!open) {
      setOpen(true);
      inputRef.current?.focus();
    } else if (value.length >= 3) {
      go(`/?search=${encodeURIComponent(value)}`);
    } else {
      inputRef.current?.focus();
    }
  };

  const clear = () => {
    setTerm("");
    setOpen(false);
    if (query) go("/");
  };

  return (
    <form
      role="search"
      onSubmit={submit}
      className={`flex h-11 items-center rounded-full transition-[width,background-color] duration-200 ${
        open
          ? "w-52 bg-white/10 backdrop-blur-xl lg:w-72"
          : "w-11 hover:bg-white/10"
      }`}
    >
      <button
        type="submit"
        aria-label="Search"
        className="flex h-full w-11 shrink-0 items-center justify-center text-white"
      >
        {searching ? (
          <Loader className="h-5 w-5 animate-spin" />
        ) : (
          <Search className="h-5 w-5" />
        )}
      </button>
      <input
        ref={inputRef}
        type="text"
        aria-label="Search titles"
        placeholder="Titles, then Enter"
        value={term}
        tabIndex={open ? 0 : -1}
        onChange={(event) => setTerm(event.target.value)}
        onKeyDown={(event) => event.key === "Escape" && clear()}
        className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-neutral-300"
      />
      {open && (
        <button
          type="button"
          onClick={clear}
          aria-label="Clear search"
          className="flex h-full w-10 shrink-0 items-center justify-center text-neutral-300 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </form>
  );
}

function HeaderContent({ searching }) {
  const pathname = usePathname();
  const { linkTo } = useHomeNavigation();
  const params = useSearchParams();
  const query = params.get("search") || "";
  const view = params.get("view") || "";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isCurrent = (link) =>
    pathname === "/" && !query && link.view === view;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color] duration-300 ${
          scrolled ? "bg-canvas/75 backdrop-blur-xl" : ""
        }`}
      >
        <div className="gutter flex h-14 items-center gap-6 md:h-[4.5rem] lg:gap-8 short:h-14">
          <Link
            {...linkTo("/")}
            className="text-xl font-black leading-none tracking-tight text-brand lg:text-2xl"
          >
            {SITE.name}
          </Link>
          <nav aria-label="Main" className="hidden gap-1 rounded-full bg-white/10 p-1 text-sm font-medium backdrop-blur-xl wide:flex">
            {LINKS.map((link) => (
              <Link
                key={link.label}
                {...linkTo(hrefFor(link.view))}
                aria-current={isCurrent(link) ? "page" : undefined}
                className="rounded-full px-4 py-1.5 text-neutral-200 transition-colors duration-150 hover:bg-white/10 hover:text-white aria-[current=page]:bg-white/20 aria-[current=page]:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto">
            <SearchBox query={query} searching={searching} />
          </div>
        </div>
      </header>

      {/* On phones the same links sit within reach of a thumb. */}
      <nav
        aria-label="Main"
        className="fixed inset-x-6 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 grid grid-cols-4 rounded-full bg-raised/90 p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.6)] ring-1 ring-white/10 backdrop-blur-xl wide:hidden"
      >
        {LINKS.map(({ icon: Icon, ...link }) => (
          <Link
            key={link.label}
            {...linkTo(hrefFor(link.view))}
            aria-current={isCurrent(link) ? "page" : undefined}
            className="flex flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium text-neutral-300 transition-colors duration-150 aria-[current=page]:bg-white/15 aria-[current=page]:text-white"
          >
            <Icon className="h-[1.125rem] w-[1.125rem]" />
            {link.label}
          </Link>
        ))}
      </nav>
    </>
  );
}

export default function SiteHeader({ searching = false }) {
  return (
    <Suspense fallback={null}>
      <HeaderContent searching={searching} />
    </Suspense>
  );
}
