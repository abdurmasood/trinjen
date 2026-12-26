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

// PLACEHOLDERS: only the mustard photo was taken for the catalogue. The other
// pieces borrow client and hero photos, and every name and description is a
// stand-in. Replace them all, with permission for each photo, before this goes
// live. The words are also printed on the pages: see catalogue-pages/README.md.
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
    slug: "blush",
    name: "Blush",
    description:
      "A pale pink outfit with a full skirt, embroidered with deep pink flowers and pale borders, with a matching dupatta.",
    photoAlt:
      "Bride twirling an embroidered pink skirt on a snowy road, with the groom behind",
    detailsAlt:
      "The bride in the outfit and dupatta, with close-ups of the deep pink flowers and the embroidered dupatta",
  },
  {
    slug: "copper",
    name: "Copper",
    description:
      "A copper outfit with embroidered, scalloped hems, a sheer dupatta and a matching pouch.",
    photoAlt:
      "Bride and groom facing each other in front of an arch of white and yellow flowers",
    detailsAlt:
      "The bride on garden steps at night, a close-up of the scalloped hems, and the bride holding hands with the groom",
  },
  {
    slug: "marigold",
    name: "Marigold",
    description:
      "A yellow outfit under an orange and plum dupatta, edged with gold fringe and mirror work.",
    photoAlt:
      "Bride standing in a carved doorway, showing the full yellow, orange and plum outfit",
    detailsAlt:
      "Close-up of the dupatta’s gold fringe, flowers and mirror work, with two portraits of the bride wearing it",
  },
  {
    slug: "ember",
    name: "Ember",
    description:
      "A deep yellow outfit scattered with small embroidered flowers, under a red, orange and plum dupatta.",
    photoAlt:
      "Bride seated indoors in a yellow outfit with an orange and plum dupatta",
    detailsAlt:
      "The bride seated in low light, a close-up of the skirt’s small flowers, and the bride below an ornate mirror",
  },
];

/** In reading order. The covers stand alone and the pages between them pair up. */
export const CATALOGUE_PAGES: CataloguePage[] = [
  {
    src: pageImage("cover"),
    alt: "Front cover: under the Trinjen masthead, a bride in orange, plum and yellow sits in warm light, smiling with her eyes lowered",
    text: "Five looks, all made by hand\n\nShaadi season\n\nBridal couture by Saima",
  },
  ...PIECES.flatMap(piecePages),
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
