"use client";

import Image from "next/image";
import posthog from "posthog-js";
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
import { offerHeavyWork } from "@/app/_components/heavy-work";
import { buildWhenQuiet } from "@/app/_components/build-when-quiet";
import type { CataloguePage } from "./catalogue-pages";
import { offeredControl, pageNumbers } from "./magazine-control";
import { MagazineControls } from "./magazine-controls";
import {
  entranceReducer,
  INITIAL_ENTRANCE,
  isEntering,
  isShown,
  riffleTimes,
  visiblePagesOf,
} from "./magazine-entrance";
import { restWhileScrolling } from "./rest-while-scrolling";
import "./magazine.css";

// How much of the magazine must be on screen before its pages flick shut.
const RIFFLE_VISIBILITY = 0.55;
// How long a visitor looks at the cover before the magazine gives up on opening.
const PATIENCE = 4000;
// The exported pages are 1200 × 1652. The stylesheet has the same number.
const PAGE_ASPECT = 1.377;
// The photos should look as they do elsewhere on the site: no ghost of the page
// behind them, and enough light that white paper looks white.
const PAPER = { showThrough: 0 };
const LIGHTING = { ambient: { intensity: 2.2 } };
// Side by side the magazine fills the screen, and drawing it at full sharpness
// takes most of a frame.
const SPREAD_PIXEL_RATIO = 1.5;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
// When leafthrough opens two pages side by side. The stylesheet has the same query.
const SPREAD = "(min-width: 768px) and (orientation: landscape)";

// If the download fails the cover stays up, rather than the whole page breaking.
const NoReader: typeof LeafThrough = forwardRef(function NoReader() {
  return null;
});
// Brings three.js with it, so it is only rendered, and fetched, when needed.
const loadReader = () =>
  import("leafthrough/react").then(
    (module) => ({ default: module.LeafThrough }),
    () => {
      posthog.logger.error("catalogue reader download failed");
      return { default: NoReader };
    },
  );
const Reader = lazy(loadReader);

/**
 * A 3D magazine to flip through. It is open when it comes into view, then flicks
 * shut. Until it has loaded, or if it can't, its cover shows.
 */
export function Magazine({ pages }: { pages: CataloguePage[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const readerRef = useRef<LeafThroughHandle>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { state, dispatch, close, stop } = useEntrance(pages, rootRef, readerRef);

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
      data-shown={isVisible || undefined}
      data-turned={state.turnedTo && true}
      data-closed={isAtFront ? "front" : isAtBack ? "back" : undefined}
      // Before the riffle a touch is most likely scrolling, so it doesn't count.
      onPointerDownCapture={() => state.phase === "riffling" && stop()}
      onKeyDownCapture={(event) => event.key !== "Tab" && stop()}
    >
      <div ref={stageRef} className="magazine-stage">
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
              maxPixelRatio={
                window.matchMedia(SPREAD).matches ? SPREAD_PIXEL_RATIO : undefined
              }
              plain={prefersReducedMotion}
              label="Catalogue"
              formatPageLabel={(detail) =>
                state.phase === "done" ? pageLabel(detail) : ""
              }
              onReady={() => {
                dispatch({ type: "ready" });
                // Without WebGL the pages are flat, and can't riffle.
                if (readerRef.current?.instance?.plain) close();
                posthog.logger.info("catalogue reader ready", {
                  page_count: pages.length,
                  plain: Boolean(readerRef.current?.instance?.plain),
                });
              }}
              onPageLoad={settlePage}
              onError={(error, page) => {
                console.warn("[leafthrough]", error);
                posthog.logger.warn("catalogue reader error", { page });
                if (page === undefined) return;
                close();
                settlePage(page);
              }}
              onPageChange={(detail) => {
                // Only the visitor's own turns, not the riffle or a rebuild.
                const isOwnTurn = state.phase === "open" || state.phase === "done";
                if (isOwnTurn && String(detail.visiblePages) !== String(visiblePages)) {
                  posthog.capture("catalogue_page_turned", {
                    first_visible_page: detail.visiblePages[0] + 1,
                    page_count: pages.length,
                    reached_end: detail.visiblePages.includes(pages.length - 1),
                  });
                }
                dispatch({ type: "turned", visiblePages: detail.visiblePages });
              }}
            />
          </Suspense>
        )}
      </div>
      <MagazineControls
        offered={offeredControl(state)}
        visiblePages={visiblePages}
        pageCount={pages.length}
        stageRef={stageRef}
        turnPage={turnPage}
      />
    </div>
  );
}

/** Announced on each turn, but not while the pages riffle by themselves. */
function pageLabel({ visiblePages, pageCount }: PageChangeDetail) {
  const pages = visiblePages.length > 1 ? "Pages" : "Page";
  return `${pages} ${pageNumbers(visiblePages)} of ${pageCount}`;
}

/** Loads the magazine before it is reached, then flicks it shut once it is in view. */
function useEntrance(
  pages: CataloguePage[],
  rootRef: RefObject<HTMLElement | null>,
  readerRef: RefObject<LeafThroughHandle | null>,
) {
  const [state, dispatch] = useReducer(entranceReducer, INITIAL_ENTRANCE);
  const { phase, entrance } = state;
  const onBuiltRef = useRef<() => void>(undefined);
  // Held on to, so the browser needn't ask for them again when it builds.
  const photosRef = useRef<HTMLImageElement[]>([]);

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
    const load = () =>
      dispatch({
        type: "near",
        isSpread: window.matchMedia(SPREAD).matches,
        prefersReducedMotion: window.matchMedia(REDUCED_MOTION).matches,
      });
    let downloaded: Promise<unknown> | undefined;
    const work = {
      download: () => (downloaded ??= download()),
      build: () =>
        new Promise<void>((resolve) => {
          onBuiltRef.current = resolve;
          load();
        }),
    };
    function download() {
      photosRef.current = pages.map(({ src }) => fetchPhoto(src));
      const photos = photosRef.current.map((photo) =>
        photo.decode().catch(() => undefined),
      );
      return Promise.all([loadReader(), ...photos]);
    }
    const withdraw = offerHeavyWork(work);
    // Building freezes the page for a moment, so the entrance hides it if it can.
    // Without one, as on returning by a link, a visitor scrolling straight here
    // would never pause, and would wait at the cover instead.
    const quiet = buildWhenQuiet({ ...work, canInterruptScroll: true });
    return () => {
      withdraw();
      quiet.stop();
    };
  }, [phase, pages]);

  useEffect(() => {
    if (phase === "idle" || phase === "loading") return;
    onBuiltRef.current?.();
    photosRef.current = [];
  }, [phase]);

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

  useEffect(() => restWhileScrolling(rootRef.current!), [rootRef]);

  useEffect(() => () => dispatch({ type: "leave" }), []);

  return { state, dispatch, close, stop };
}

function fetchPhoto(src: string) {
  const photo = new window.Image();
  photo.fetchPriority = "low";
  // As leafthrough asks for it, or the browser would fetch it twice.
  photo.crossOrigin = "anonymous";
  photo.src = src;
  return photo;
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
