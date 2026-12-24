/** How far the corner is turned back, in pixels, at rest and when hovered. */
export const HEM_SIZES = {
  desktop: { rest: 280, open: 314 },
  phone: { rest: 236, open: 266 },
};

/** How much of the hero has scrolled away when the hem is folded shut. */
const SHUT_AT = 0.35;
/** Past the hero's edges, which clip it; otherwise sizes between two pixels show the dark hero there. */
const PAGE_BLEED = 2;
const EDGE_STEP = 4;
const CORNER_RADIUS = 7;
/** Long, loose stitches, as a tailor tacks cloth before sewing it. */
const TACK = { length: 17, spacing: 25, inset: 20, start: 26, endGap: 42 };

export type HemFold = {
  flap: string;
  page: string;
  tacking: string;
  crease: string;
  softCrease: string;
  nearShadow: string;
  farShadow: string;
};

/** What is left of a hem of `size` once the page has scrolled; shut, it stays at 0. */
export function hemSizeAtScroll(size: number, scrolled: number, heroHeight: number) {
  const shut = Math.min(Math.max(scrolled / (heroHeight * SHUT_AT), 0), 1);
  return size * (1 - shut);
}

/**
 * Outlines of a corner turned back by `size`. The origin is the tip of the
 * turned cloth, so whatever is drawn on it stays put while the fold, running
 * from (size, 0) to (0, size), sweeps away from it.
 */
export function foldHem(size: number): HemFold {
  const at = (x: number, y: number) => `${round(x * size)} ${round(y * size)}`;
  // Slightly bowed, so that it reads as cloth and not paper.
  const foldMiddle = at(0.5354, 0.5354);
  const past = round(size + PAGE_BLEED);

  // Deepest mid-fold and gone at both ends, where cloth would touch the page.
  const shadow = (reach: number) =>
    `M${at(0.93, 0.07)}Q${at(0.5, 0.5)} ${at(0.07, 0.93)}Q${at(0.5 + reach, 0.5 + reach)} ${at(0.93, 0.07)}Z`;

  return {
    flap: `${cutEdge(size)}L${at(0, 1)}Q${foldMiddle} ${at(1, 0)}Z`,
    page: `M${at(1, 0)}Q${foldMiddle} ${at(0, 1)}L0 ${past}L${past} ${past}L${past} 0Z`,
    tacking: tackingLine(size),
    crease: `M${at(0.8, 0.1)}Q${at(0.42, 0.3)} ${at(0.3, 0.62)}`,
    softCrease: `M${at(0.1, 0.86)}Q${at(0.16, 0.6)} ${at(0.12, 0.5)}`,
    nearShadow: shadow(0.07),
    farShadow: shadow(0.4),
  };
}

/** From one end of the fold, round the tip, to the other; never quite straight, as scissors leave it. */
function cutEdge(size: number) {
  const radius = Math.min(CORNER_RADIUS, size / 2);
  const wobble = (distance: number) => Math.sin(distance / 31) * 0.55 + Math.sin(distance / 13.7 + 1) * 0.3;
  const inward = (distance: number) => round(bow(distance, size) + wobble(distance));

  let top = `M${round(size)} 0`;
  let left = "";
  for (let distance = radius; distance < size; distance += EDGE_STEP) {
    left += `L${inward(distance)} ${round(distance)}`;
  }
  for (let distance = size - EDGE_STEP; distance > radius; distance -= EDGE_STEP) {
    top += `L${round(distance)} ${inward(distance)}`;
  }
  return `${top}Q0 0 ${left.slice(1) || "0 0"}`;
}

/** Counted from the tip, so the stitches stay where they are as the cloth turns. */
function tackingLine(size: number) {
  let path = "";
  for (const isLeft of [false, true]) {
    const point = (along: number, across: number) =>
      isLeft ? `${round(across)} ${round(along)}` : `${round(along)} ${round(across)}`;

    for (let index = 0; ; index += 1) {
      const seed = index + (isLeft ? 50 : 0);
      const start = TACK.start + index * TACK.spacing + unevenness(seed);
      const end = start + TACK.length + unevenness(seed + 9);
      if (end > size - TACK.endGap) break;
      const startInset = TACK.inset + bow(start, size) + unevenness(seed + 20);
      const endInset = TACK.inset + bow(end, size) + unevenness(seed + 30);
      const slack = (startInset + endInset) / 2 + unevenness(seed + 4) + 0.4;
      path += `M${point(start, startInset)}Q${point((start + end) / 2, slack)} ${point(end, endInset)}`;
    }
  }
  return path;
}

/** How far the edge curves in from a straight line, `distance` away from the tip. */
function bow(distance: number, size: number) {
  return size === 0 ? 0 : 0.07 * distance * (1 - distance / size);
}

/** Between -0.6 and 0.6, always the same for the same seed, so that server and browser agree. */
function unevenness(seed: number) {
  return Math.sin(seed * 12.9898) * 0.6;
}

function round(value: number) {
  return Math.round(value * 10) / 10;
}
