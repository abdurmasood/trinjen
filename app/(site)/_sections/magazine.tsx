"use client";

import Image from "next/image";
import {
  forwardRef,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import type { LeafThrough, LeafThroughHandle } from "leafthrough/react";
import type { CataloguePage } from "./catalogue-pages";
import "./magazine.css";

// A screen away, so the magazine is usually ready by the time it is reached.
const LOAD_MARGIN = "100% 0px";
// The exported pages are 1200 × 1652. The stylesheet has the same number.
const PAGE_ASPECT = 1.377;
// Pages to fetch either side of the open ones. Each is up to 350KB.
const PRELOAD = 3;
// The photos should look as they do elsewhere on the site: no ghost of the page
// behind them, and enough light that white paper looks white.
const PAPER = { showThrough: 0 };
const LIGHTING = { ambient: { intensity: 2.2 } };
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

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

/** A 3D magazine to flip through. Until it loads, or if it can't, its cover shows. */
export function Magazine({ pages }: { pages: CataloguePage[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const readerRef = useRef<LeafThroughHandle>(null);
  const isNear = useIsNear(rootRef);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isReady, setIsReady] = useState(false);
  // Unset until the first turn, so the closed cover doesn't slide into place.
  const [turnedTo, setTurnedTo] = useState<number[]>();

  const visiblePages = turnedTo ?? [0];
  const isAtFront = visiblePages.includes(0);
  const isAtBack = visiblePages.includes(pages.length - 1);

  return (
    <div
      ref={rootRef}
      className="magazine"
      data-ready={isReady || undefined}
      data-turned={turnedTo && true}
      data-closed={isAtFront ? "front" : isAtBack ? "back" : undefined}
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
        {isNear && (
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
              loop={false}
              preload={PRELOAD}
              plain={prefersReducedMotion}
              label="Catalogue"
              onReady={() => setIsReady(true)}
              onPageChange={(detail) => setTurnedTo(detail.visiblePages)}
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
          aria-disabled={!isReady || isAtFront}
          onClick={() => readerRef.current?.prev()}
        >
          Previous
        </button>
        <button
          type="button"
          className="micro-caps thread-link"
          aria-label="Next page"
          aria-disabled={!isReady || isAtBack}
          onClick={() => readerRef.current?.next()}
        >
          Next
        </button>
      </div>
    </div>
  );
}

/** Turns true once the element is almost on screen, and stays true. */
function useIsNear(elementRef: RefObject<HTMLElement | null>) {
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    if (isNear) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsNear(entry.isIntersecting),
      { rootMargin: LOAD_MARGIN },
    );
    observer.observe(elementRef.current!);
    return () => observer.disconnect();
  }, [isNear, elementRef]);

  return isNear;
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
