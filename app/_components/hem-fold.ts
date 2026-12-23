/** How far the corner is turned back, in pixels, at rest and when hovered. */
export const HEM_SIZES = {
  desktop: { rest: 254, open: 290 },
  phone: { rest: 216, open: 246 },
};

/** Past the hero's edges, which clip it; otherwise sizes between two pixels show the dark hero there. */
const PAGE_BLEED = 2;
const CORNER_RADIUS = 9;
const STITCH_INSET = 12;
const STITCH_END_GAP = 34;
const SMALLEST_STITCHED_SIZE = 90;

export type HemFold = {
  flap: string;
  page: string;
  stitch: string;
  crease: string;
  nearShadow: string;
  farShadow: string;
};

/**
 * Outlines of a corner turned back by `size`. The origin is the tip of the
 * turned cloth, so whatever is printed on it stays put while the fold, running
 * from (size, 0) to (0, size), sweeps away from it.
 */
export function foldHem(size: number): HemFold {
  const at = (x: number, y: number) => `${round(x * size)} ${round(y * size)}`;
  // Slightly bowed, so that it reads as cloth and not paper.
  const fold = `M${at(1, 0)}Q${at(0.5354, 0.5354)} ${at(0, 1)}`;
  const radius = Math.min(CORNER_RADIUS, size / 2);
  const past = round(size + PAGE_BLEED);

  // Deepest mid-fold and gone at both ends, where cloth would touch the page.
  const shadow = (reach: number) =>
    `M${at(0.93, 0.07)}Q${at(0.5, 0.5)} ${at(0.07, 0.93)}Q${at(0.5 + reach, 0.5 + reach)} ${at(0.93, 0.07)}Z`;

  return {
    flap: `${fold}Q${at(0.035, 0.5)} 0 ${radius}Q0 0 ${radius} 0Q${at(0.5, 0.035)} ${at(1, 0)}Z`,
    page: `${fold}L0 ${past}L${past} ${past}L${past} 0Z`,
    stitch: size < SMALLEST_STITCHED_SIZE ? "" : stitchLine(size),
    crease: `M${at(0.8, 0.1)}Q${at(0.42, 0.3)} ${at(0.3, 0.62)}`,
    nearShadow: shadow(0.07),
    farShadow: shadow(0.4),
  };
}

function stitchLine(size: number) {
  const end = round(size - STITCH_END_GAP);
  const middle = round(size / 2);
  const bowed = round(STITCH_INSET + size * 0.035);
  return `M${STITCH_INSET} ${end}Q${bowed} ${middle} ${STITCH_INSET} ${STITCH_INSET}Q${middle} ${bowed} ${end} ${STITCH_INSET}`;
}

function round(value: number) {
  return Math.round(value * 10) / 10;
}
