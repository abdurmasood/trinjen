type RailSize = { scrollLeft: number; scrollWidth: number; clientWidth: number };

export type Direction = "next" | "prev";

// Browsers settle on fractions of a pixel, so this close counts as there.
const TOLERANCE = 2;

/** How much of the rail is on screen, and how far along it is, both from 0 to 1. */
export function railPosition({ scrollLeft, scrollWidth, clientWidth }: RailSize) {
  const furthest = scrollWidth - clientWidth;
  return {
    seen: scrollWidth > 0 ? Math.min(1, clientWidth / scrollWidth) : 1,
    // Safari scrolls past the ends and springs back.
    progress: furthest > 0 ? Math.min(1, Math.max(0, scrollLeft / furthest)) : 0,
    isAtStart: scrollLeft <= TOLERANCE,
    isAtEnd: scrollLeft >= furthest - TOLERANCE,
  };
}

/**
 * Where an arrow should scroll to. `stops` are the cards' own positions. The last
 * ones may lie beyond the end, where the browser stops short by itself.
 */
export function nextStop(stops: number[], scrollLeft: number, direction: Direction) {
  return direction === "next"
    ? (stops.find((stop) => stop > scrollLeft + TOLERANCE) ?? scrollLeft)
    : (stops.findLast((stop) => stop < scrollLeft - TOLERANCE) ?? 0);
}
