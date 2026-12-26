type Photo = { src: string; alt: string };

export type Commission = {
  slug: string;
  client: string;
  occasion: string;
  itemName: string;
  /** The item's name, broken into the lines of the page's giant title. */
  lettering: string[];
  photo: Photo;
  story: string[];
  gallery: Photo[];
};

// PLACEHOLDERS: none of this is real client work. Replace the slugs, names,
// photos and stories, with each client's permission, before this goes live.
export const COMMISSIONS: Commission[] = [
  {
    slug: "armeens-nikkah",
    client: "Armeen’s Nikkah",
    occasion: "Bridal",
    itemName: "Roséline",
    lettering: ["Rosé", "line"],
    photo: {
      src: "/images/commissions/bride-in-pink-with-henna.jpg",
      alt: "Bride in an embroidered pink outfit and dupatta, with henna and pearl bangles",
    },
    story: [
      "Placeholder: what the client asked for, and the occasion it was for.",
      "Placeholder: what was made, the techniques used and how long it took.",
    ],
    gallery: [
      {
        src: "/images/commissions/bride-in-pink-close-up.jpg",
        alt: "Close-up of the bride leaning on the groom, showing the embroidered dupatta and henna",
      },
      {
        src: "/images/commissions/bride-in-pink-twirling.jpg",
        alt: "Bride twirling an embroidered pink skirt on a snowy road, with the groom behind",
      },
      {
        src: "/images/commissions/bride-in-pink-under-veil.jpg",
        alt: "Bride and groom close together under a sheer pink veil",
      },
    ],
  },
  {
    slug: "ayeshas-mehndi",
    client: "Ayesha’s Mehndi",
    occasion: "Evening",
    itemName: "Mehrunisa",
    lettering: ["Meh", "ru", "nisa"],
    photo: {
      src: "/images/commissions/bride-in-orange-smiling.jpg",
      alt: "Bride smiling in an embroidered orange and plum dupatta, with henna and gold bangles",
    },
    story: [
      "Placeholder: what the client asked for, and the occasion it was for.",
      "Placeholder: what was made, the techniques used and how long it took.",
    ],
    gallery: [
      {
        src: "/images/commissions/bride-in-orange-close-up.jpg",
        alt: "Close-up of the bride looking aside, showing the dupatta’s gold fringe and mirror work",
      },
      {
        src: "/images/commissions/bride-in-orange-in-doorway.jpg",
        alt: "Bride standing in a carved doorway, showing the full yellow, orange and plum outfit",
      },
    ],
  },
  {
    slug: "nadias-walima",
    client: "Nadia’s Walima",
    occasion: "Bridal",
    itemName: "Gulnaar",
    lettering: ["Gul", "na", "ar"],
    photo: {
      src: "/images/commissions/bride-in-copper-on-garden-steps.jpg",
      alt: "Bride standing on garden steps at night in an embroidered copper outfit and dupatta, with a matching pouch",
    },
    story: [
      "Placeholder: what the client asked for, and the occasion it was for.",
      "Placeholder: what was made, the techniques used and how long it took.",
    ],
    gallery: [
      {
        src: "/images/commissions/bride-in-copper-holding-hands.jpg",
        alt: "Bride in the copper outfit holding hands with the groom on the garden steps",
      },
      {
        src: "/images/commissions/bride-in-copper-under-flowers.jpg",
        alt: "Bride and groom facing each other in front of an arch of white and yellow flowers",
      },
    ],
  },
];
