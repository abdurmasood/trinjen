"use client";

import Image from "next/image";
import {
  forwardRef,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useSyncExternalStore,
  type RefObject,
} from "react";
import type {
  LeafThrough,
  LeafThroughHandle,
  PageChangeDetail,
} from "leafthrough/react";
import type { CataloguePage } from "./catalogue-pages";
import {
  entranceReducer,
  INITIAL_ENTRANCE,
  isEntering,
  isShown,
  riffleTimes,
  visiblePagesOf,
} from "./magazine-entrance";
import "./magazine.css";

// A screen away, so every page is usually ready by the time it is reached. Any
// further and a wide screen would load it all from the top of the homepage.
const LOAD_MARGIN = "100% 0px";
// How much of the magazine must be on screen before its pages flick shut.
const RIFFLE_VISIBILITY = 0.55;
// How long a visitor looks at an empty space before the cover shows instead.
const PATIENCE = 4000;
// The exported pages are 1200 × 1652. The stylesheet has the same number.
const PAGE_ASPECT = 1.377;
// The photos should look as they do elsewhere on the site: no ghost of the page
// behind them, and enough light that white paper looks white.
const PAPER = { showThrough: 0 };
const LIGHTING = { ambient: { intensity: 2.2 } };
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
// When leafthrough opens two pages side by side. The stylesheet has the same query.
const SPREAD = "(min-width: 768px) and (orientation: landscape)";

// If the download fails the cover stays up, rather than the whole page breaking.
const NoReader: typeof LeafThrough = forwardRef(function NoReader() {
  return null;
});
// Brings three.js with it, so it is only rendered, and fetched, when needed.
const Reader = lazy(() =>
  import("leafthrough/react").then(
    (module) => ({ default: module.LeafThrough }),
    () => ({ default: NoReader }),
  ),
);

/**
 * A 3D magazine to flip through. It is open when it comes into view, then flicks
 * shut. If it can't load, its cover shows.
 */
export function Magazine({ pages }: { pages: CataloguePage[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const readerRef = useRef<LeafThroughHandle>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { state, dispatch, close, stop } = useEntrance(rootRef, readerRef);

  const visiblePages = visiblePagesOf(state);
  const isVisible = isShown(state);
  const isAtFront = visiblePages.includes(0);
  const isAtBack = visiblePages.includes(pages.length - 1);

  function settlePage(page: number) {
    dispatch({ type: "pageSettled", page, pageCount: pages.length });
  }

  function turnPage(direction: "next" | "prev") {
    if (!isVisible) return;
    stop();
    readerRef.current?.[direction]();
  }

  return (
    <div
      ref={rootRef}
      className="magazine"
      data-phase={state.phase}
      data-shown={isVisible || undefined}
      data-turned={state.turnedTo && true}
      data-closed={isAtFront ? "front" : isAtBack ? "back" : undefined}
      // Before the riffle a touch is most likely scrolling, so it doesn't count.
      onPointerDownCapture={() => state.phase === "riffling" && stop()}
      onKeyDownCapture={(event) => event.key !== "Tab" && stop()}
    >
      <div className="magazine-stage">
        <Image
          src={pages[0].src}
          alt={pages[0].alt}
          width={1200}
          height={1652}
          unoptimized
          className="magazine-cover"
        />
        {state.phase !== "idle" && (
          <Suspense>
            <Reader
              ref={readerRef}
              className="magazine-reader"
              pages={pages}
              // Next rebuilds the magazine when a kept page is returned to.
              startPage={visiblePages[0]}
              pageAspect={PAGE_ASPECT}
              paper={PAPER}
              lighting={LIGHTING}
              motion={{ speed: state.entrance.speed }}
              loop={false}
              // Every page, as the riffle would show missing ones blank.
              preload={Infinity}
              plain={prefersReducedMotion}
              label="Catalogue"
              formatPageLabel={(detail) =>
                state.phase === "done" ? pageLabel(detail) : ""
              }
              onReady={() => {
                dispatch({ type: "ready" });
                // Without WebGL the pages are flat, and can't riffle.
                if (readerRef.current?.instance?.plain) close();
              }}
              onPageLoad={settlePage}
              onError={(error, page) => {
                console.warn("[leafthrough]", error);
                if (page === undefined) return;
                close();
                settlePage(page);
              }}
              onPageChange={({ visiblePages }) =>
                dispatch({ type: "turned", visiblePages })
              }
            />
          </Suspense>
        )}
      </div>
      <div className="magazine-controls">
        {/* Not `disabled`, which would drop keyboard focus at either cover. */}
        <button
          type="button"
          className="micro-caps thread-link"
          aria-label="Previous page"
          aria-disabled={!isVisible || isAtFront}
          onClick={() => turnPage("prev")}
        >
          Previous
        </button>
        <button
          type="button"
          className="micro-caps thread-link"
          aria-label="Next page"
          aria-disabled={!isVisible || isAtBack}
          onClick={() => turnPage("next")}
        >
          Next
        </button>
      </div>
    </div>
  );
}

/** Announced on each turn, but not while the pages riffle by themselves. */
function pageLabel({ visiblePages, pageCount }: PageChangeDetail) {
  const numbers = visiblePages.map((page) => page + 1);
  const pages = numbers.length > 1 ? "Pages" : "Page";
  return `${pages} ${numbers.join("–")} of ${pageCount}`;
}

/** Loads the magazine as it gets near, then flicks it shut once it is in view. */
function useEntrance(
  rootRef: RefObject<HTMLElement | null>,
  readerRef: RefObject<LeafThroughHandle | null>,
) {
  const [state, dispatch] = useReducer(entranceReducer, INITIAL_ENTRANCE);
  const { phase, entrance } = state;

  /** Skips to the closed cover. */
  const close = useCallback(() => {
    if (phase === "done") return;
    dispatch({ type: "close" });
    readerRef.current?.goTo(0);
  }, [phase, readerRef]);

  /** Hands over to the reader, wherever the riffle has got to. */
  function stop() {
    const visiblePages = readerRef.current?.instance?.visiblePages;
    if (visiblePages) dispatch({ type: "stop", visiblePages });
  }

  useEffect(() => {
    if (phase !== "idle") return;
    return observe(rootRef.current!, { rootMargin: LOAD_MARGIN }, (entry) => {
      if (!entry.isIntersecting) return;
      dispatch({
        type: "near",
        isSpread: window.matchMedia(SPREAD).matches,
        prefersReducedMotion: window.matchMedia(REDUCED_MOTION).matches,
      });
    });
  }, [phase, rootRef]);

  useEffect(() => {
    if (phase !== "loading" && phase !== "open") return;
    let timer: number | undefined;
    const stage = rootRef.current!.querySelector(".magazine-stage")!;
    const options = { threshold: RIFFLE_VISIBILITY };
    const disconnect = observe(stage, options, (entry) => {
      window.clearTimeout(timer);
      if (entry.intersectionRatio < RIFFLE_VISIBILITY) return;
      if (phase === "open") dispatch({ type: "riffle" });
      else timer = window.setTimeout(close, PATIENCE);
    });
    return () => {
      disconnect();
      window.clearTimeout(timer);
    };
  }, [phase, close, rootRef]);

  useEffect(() => {
    if (phase !== "riffling") return;
    const timers = riffleTimes(entrance).map((time) =>
      window.setTimeout(() => readerRef.current?.prev(), time),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [phase, entrance, readerRef]);

  // Turning the screen rebuilds the magazine with a different number of turns.
  useEffect(() => {
    if (phase !== "loading" && !isEntering({ phase })) return;
    const queries = [SPREAD, REDUCED_MOTION].map((q) => window.matchMedia(q));
    queries.forEach((query) => query.addEventListener("change", close));
    return () =>
      queries.forEach((query) => query.removeEventListener("change", close));
  }, [phase, close]);

  useEffect(() => () => dispatch({ type: "leave" }), []);

  return { state, dispatch, close, stop };
}

function observe(
  element: Element,
  options: IntersectionObserverInit,
  onChange: (entry: IntersectionObserverEntry) => void,
) {
  const observer = new IntersectionObserver(
    (entries) => onChange(entries[entries.length - 1]),
    options,
  );
  observer.observe(element);
  return () => observer.disconnect();
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED_MOTION);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}
