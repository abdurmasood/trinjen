"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { nextStop, railPosition, type Direction } from "./rail-position";

type SpotlightRailProps = { title: string; children: ReactNode };

/** Cards on one line to scroll through, with a thread showing how far along. */
export function SpotlightRail({ title, children }: SpotlightRailProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState({ isAtStart: true, isAtEnd: false });

  // Next hides this page rather than unmounting it. A plain effect cleans up too
  // late: the observer would see the hidden rail after the refs are cleared.
  useLayoutEffect(() => {
    const rail = railRef.current!;
    const update = () => {
      const { seen, progress, isAtStart, isAtEnd } = railPosition(rail);
      // Straight to the style, so scrolling doesn't render on every frame.
      threadRef.current!.style.setProperty("--seen", String(seen));
      threadRef.current!.style.setProperty("--progress", String(progress));
      setEnds((last) =>
        last.isAtStart === isAtStart && last.isAtEnd === isAtEnd
          ? last
          : { isAtStart, isAtEnd },
      );
    };
    // Reports once on its own, so this also sets the starting position.
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(rail);
    rail.addEventListener("scroll", update, { passive: true });
    return () => {
      resizeObserver.disconnect();
      rail.removeEventListener("scroll", update);
    };
  }, []);

  function scrollToCard(direction: Direction) {
    const rail = railRef.current!;
    const cards = Array.from(rail.children) as HTMLElement[];
    const stops = cards.map((card) => card.offsetLeft - cards[0].offsetLeft);
    // The stylesheet decides whether this glides.
    rail.scrollTo({ left: nextStop(stops, rail.scrollLeft, direction) });
  }

  return (
    <>
      <div className="spotlight-header">
        <h2 className="archive-title">{title}</h2>
        <div className="spotlight-arrows">
          <Arrow direction="prev" isDisabled={ends.isAtStart} onPress={scrollToCard} />
          <Arrow direction="next" isDisabled={ends.isAtEnd} onPress={scrollToCard} />
        </div>
      </div>
      {/* Lenis would otherwise turn a slightly slanted swipe into page scroll. */}
      <div ref={railRef} className="spotlight-rail" data-lenis-prevent-horizontal>
        {children}
      </div>
      <div ref={threadRef} className="spotlight-thread" aria-hidden="true" />
    </>
  );
}

type ArrowProps = {
  direction: Direction;
  isDisabled: boolean;
  onPress: (direction: Direction) => void;
};

function Arrow({ direction, isDisabled, onPress }: ArrowProps) {
  const isNext = direction === "next";
  return (
    <button
      type="button"
      className="spotlight-arrow"
      aria-label={isNext ? "Next client" : "Previous client"}
      // Not `disabled`, which would drop keyboard focus at the last client.
      aria-disabled={isDisabled}
      onClick={() => !isDisabled && onPress(direction)}
    >
      <svg viewBox="0 0 24 12" fill="none" stroke="currentColor" aria-hidden="true">
        <path d={isNext ? "M0 6h23M18 1l5 5-5 5" : "M24 6H1M6 1 1 6l5 5"} />
      </svg>
    </button>
  );
}
