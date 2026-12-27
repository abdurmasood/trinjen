export type CataloguePage = {
  src: string;
  alt: string;
  /** What is printed on the page, for screen readers. Blank lines split paragraphs. */
  text?: string;
};

type Piece = {
  slug: string;
  name: string;
  description: string;
  /** Describes the left page, a single photo. */
  photoAlt: string;
  /** Describes the close-ups on the right page. */
  detailsAlt: string;
};

const HOW_IT_WAS_MADE =
  "Placeholder: the fabric, the handwork and how it was made.";

// PLACEHOLDERS: every name and description is a stand-in. Replace them before
// this goes live. The words are also printed on the pages: see
// catalogue-pages/README.md.
export const PIECES: Piece[] = [
  {
    slug: "mustard",
    name: "Mustard",
    description:
      "A mustard kameez embroidered at the neckline, sleeves and hem, over a rust skirt, with a sheer plum dupatta.",
    photoAlt:
      "Mustard kameez with embroidered neckline, sleeves and hem, over a rust skirt, with a sheer plum dupatta",
    detailsAlt:
      "Close-ups of the embroidered neckline, a sleeve, the rust flowers and the plum dupatta",
  },
  {
    slug: "cream",
    name: "Cream",
    description:
      "A cream kameez in a gold lattice of flowers, with paisleys at the neckline and hem, over cream trousers.",
    photoAlt:
      "Cream kameez covered in a gold lattice of small flowers, with paisleys at the neckline and hem, over plain cream trousers",
    detailsAlt:
      "Close-ups of the paisley neckline, a banded cuff, the flower lattice and the paisley hem",
  },
];

const COMING_SOON: CataloguePage = {
  src: pageImage("coming-soon"),
  alt: "A page kept for a piece still to come",
  text: "Coming soon",
};

/** Spreads waiting for a piece. Take one away for each piece added. */
const COMING_SOON_SPREADS = 3;

/** In reading order. The covers stand alone and the pages between them pair up. */
export const CATALOGUE_PAGES: CataloguePage[] = [
  {
    src: pageImage("cover"),
    alt: "Front cover: under the Trinjen masthead, a bride in orange, plum and yellow sits in warm light, smiling with her eyes lowered",
    text: "Five looks, all made by hand\n\nShaadi season\n\nBridal couture by Saima",
  },
  ...PIECES.flatMap(piecePages),
  ...Array<CataloguePage>(COMING_SOON_SPREADS * 2).fill(COMING_SOON),
  {
    src: pageImage("back-cover"),
    alt: "Back cover: the Trinjen monogram in white on black",
  },
];

/** The photo is on the left of the spread and the details face it. */
function piecePages(piece: Piece): CataloguePage[] {
  const { slug, name, description, photoAlt, detailsAlt } = piece;
  return [
    { src: pageImage(slug), alt: photoAlt },
    {
      src: pageImage(`${slug}-details`),
      alt: detailsAlt,
      text: [name, description, HOW_IT_WAS_MADE].join("\n\n"),
    },
  ];
}

function pageImage(name: string) {
  return `/images/catalogue/${name}.webp`;
}
