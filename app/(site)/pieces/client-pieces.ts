import type { StaticImageData } from "next/image";
import blushByLamplight from "@/public/images/client-pieces/bride-in-blush-by-lamplight.jpg";
import blushByWindow from "@/public/images/client-pieces/bride-in-blush-by-window.jpg";
import blushHoldingPouch from "@/public/images/client-pieces/bride-in-blush-holding-pouch.jpg";
import blushOnStaircase from "@/public/images/client-pieces/bride-in-blush-on-staircase.jpg";
import copperHoldingHands from "@/public/images/client-pieces/bride-in-copper-holding-hands.jpg";
import copperOnGardenSteps from "@/public/images/client-pieces/bride-in-copper-on-garden-steps.jpg";
import copperUnderFlowers from "@/public/images/client-pieces/bride-in-copper-under-flowers.jpg";
import greenCloseUp from "@/public/images/client-pieces/bride-in-green-close-up.jpg";
import greenHoldingDupatta from "@/public/images/client-pieces/bride-in-green-holding-dupatta.jpg";
import greenOnStaircase from "@/public/images/client-pieces/bride-in-green-on-staircase.jpg";
import orangeCloseUp from "@/public/images/client-pieces/bride-in-orange-close-up.jpg";
import orangeInDoorway from "@/public/images/client-pieces/bride-in-orange-in-doorway.jpg";
import orangeSmiling from "@/public/images/client-pieces/bride-in-orange-smiling.jpg";
import pinkCloseUp from "@/public/images/client-pieces/bride-in-pink-close-up.jpg";
import pinkTwirling from "@/public/images/client-pieces/bride-in-pink-twirling.jpg";
import pinkUnderVeil from "@/public/images/client-pieces/bride-in-pink-under-veil.jpg";
import pinkWithHenna from "@/public/images/client-pieces/bride-in-pink-with-henna.jpg";

type Photo = { src: StaticImageData; alt: string };

export type ClientPiece = {
  slug: string;
  client: string;
  itemName: string;
  /** The item's name, broken into the lines of the page's giant title. */
  lettering: string[];
  photo: Photo;
  /** Shown in place of the photo when its homepage card is hovered. */
  secondLook: StaticImageData;
  story: string[];
  /** The rest of the story, shown after the first two gallery photos. */
  storyContinued?: string[];
  gallery: Photo[];
};

// PLACEHOLDERS: none of this is real client work. Replace the slugs, names,
// photos and stories, with each client's permission, before this goes live.
export const CLIENT_PIECES: ClientPiece[] = [
  {
    slug: "munisahs-nikkah",
    client: "Munisah’s Nikkah",
    itemName: "Eden",
    lettering: ["Ed", "en"],
    photo: {
      src: blushByLamplight,
      alt: "Bride in an embroidered blush outfit and dupatta, standing in a lamplit room",
    },
    secondLook: blushHoldingPouch,
    story: [
      "When Munisah came to us, she wanted to wear flowers to her nikkah. She had a soft blush in mind, with colour in it, and she wanted to keep her head covered without hiding the work underneath.",
      "So we started with the dupatta. We kept the fabric sheer and ran a vine around its border, with coral blooms and olive leaves big enough to make out from across a room. Every petal is edged in gold. Up close, the leaves have gold veins, stitched like tiny sprigs of wheat.",
    ],
    storyContinued: [
      "With that much happening on the dupatta, we kept the outfit under it to blush and gold. The bodice is worked closely from the neckline down. Below it the embroidery opens out into small gold flowers, spaced so the cloth can still move. At the hem of the skirt we scattered gold dots, a few at first, then more and more, until the last few inches are almost solid gold. It caught the light on every stair she climbed.",
      "Then we made her a pouch to carry. It’s the most densely worked part of the whole outfit, with gold flowers and scrolls packed edge to edge, a twisted gold cord, and tassels strung with gold and clear beads. In our favourite photo from the day, it’s resting in her lap under her hennaed hands.",
      "We named the piece Eden.",
    ],
    gallery: [
      {
        src: blushOnStaircase,
        alt: "Bride seen from behind on a staircase, showing the blush dupatta’s embroidered floral border",
      },
      {
        src: blushByWindow,
        alt: "Bride in the blush outfit seated by a garden window, looking aside",
      },
      {
        src: blushHoldingPouch,
        alt: "Close-up of the bride’s hennaed hands holding an embroidered pouch with beaded tassels",
      },
    ],
  },
  {
    slug: "ayeshas-mehndi",
    client: "Ayesha’s Mehndi",
    itemName: "Mehrunisa",
    lettering: ["Meh", "ru", "nisa"],
    photo: {
      src: orangeSmiling,
      alt: "Bride smiling in an embroidered orange and plum dupatta, with henna and gold bangles",
    },
    secondLook: orangeInDoorway,
    story: [
      "One colour was never going to be enough for Ayesha’s mehndi. She wanted an outfit bright enough for a night of music, with mirrors to catch the light when she moved.",
      "We gave the dupatta all of it. It’s pieced together from panels of plum, burnt orange and coral pink, sheer enough that the colours deepen where they overlap. We covered the joins with a fine gold vine, dotted with little round mirrors, so each seam became part of the embroidery.",
    ],
    storyContinued: [
      "The border took the most work. Gold flowers and leaves run the whole way round, with mirrors set between them and a thick gold fringe along the edge. Turn it over and there’s a strip of red brocade on the underside. You only see it where the dupatta frames her face.",
      "Underneath, she wore mustard yellow, scattered with tiny gold flowers from top to bottom. We beaded the neckline in pink, purple and orange, and finished the hem with patches of orange and plum, so the colours of the dupatta turn up again at her feet.",
      "This one is called Mehrunisa.",
    ],
    gallery: [
      {
        src: orangeCloseUp,
        alt: "Close-up of the bride looking aside, showing the dupatta’s gold fringe and mirror work",
      },
      {
        src: orangeInDoorway,
        alt: "Bride standing in a carved doorway, showing the full yellow, orange and plum outfit",
      },
    ],
  },
  {
    slug: "munisahs-dholki",
    client: "Munisah’s Dholki",
    itemName: "Luna",
    lettering: ["Lu", "na"],
    photo: {
      src: greenHoldingDupatta,
      alt: "Bride on stone steps looking down, holding the edge of her emerald dupatta with hennaed hands",
    },
    secondLook: greenCloseUp,
    story: [
      "For her dholki, Munisah wanted the opposite of her soft blush nikkah. She had deep colours in mind, the kind that look their best after dark, and plenty of gold to go with them.",
      "We began with the skirt, in a navy velvet so dark it’s almost black until the light hits it. Thin lines of gold flowers run down its length and lead the eye to the hem, where a row of large gold blooms sits close together, all the way round.",
    ],
    storyContinued: [
      "The top is where you want to look closely. It’s gold on gold, with curling leaves and flowers raised off the cloth, tiny clear stones tucked in between, and a single row of them around the neckline. We kept the sleeves short and left some of the fabric plain, so there was room for her bangles and henna.",
      "Over it all went an emerald dupatta, sheer enough to turn a deeper green where it falls across the velvet. We scattered it with gold dots, like a clear night sky, and gave it a wide border of small flowers and leaves to hold its shape around her face.",
      "With all that night sky in it, we called it Luna.",
    ],
    gallery: [
      {
        src: greenOnStaircase,
        alt: "Bride seated on the steps in a gold embroidered top, navy velvet skirt and emerald dupatta",
      },
      {
        src: greenCloseUp,
        alt: "Close-up of the gold embroidered bodice, beaded dupatta border, henna and gold bangles",
      },
    ],
  },
  {
    slug: "armeens-nikkah",
    client: "Armeen’s Nikkah",
    itemName: "Roséline",
    lettering: ["Rosé", "line"],
    photo: {
      src: pinkWithHenna,
      alt: "Bride in an embroidered pink outfit and dupatta, with henna and pearl bangles",
    },
    secondLook: pinkTwirling,
    story: [
      "Armeen had her heart set on pink. She wanted it soft enough for a nikkah, but with some life in it, and a skirt she could really spin in.",
      "We chose a pale rose with a sheen to it, then went looking for a second pink to wake it up. A deep raspberry did it. On the shirt it’s a small four-petalled flower with a pearl at its centre, sitting in a crescent of tiny beads. That one flower repeats in rows down the front.",
    ],
    storyContinued: [
      "On the skirt, the flowers grow. Raspberry bouquets climb up from the hem, each one framed in pale beadwork, with a scalloped line curving beneath them. You get the full picture when she turns and the whole skirt opens out.",
      "The dupatta is a shade closer to peach. Its border is packed with gold thread flowers, pearls and little clear beads, and it’s backed in the same raspberry, so a flash of it shows whenever the edge folds over.",
      "Last came the veil, a fine pink net dotted with gold. It turned out to be big enough for two.",
      "We named this one Roséline.",
    ],
    gallery: [
      {
        src: pinkCloseUp,
        alt: "Close-up of the bride leaning on the groom, showing the embroidered dupatta and henna",
      },
      {
        src: pinkTwirling,
        alt: "Bride twirling an embroidered pink skirt on a snowy road, with the groom behind",
      },
      {
        src: pinkUnderVeil,
        alt: "Bride and groom close together under a sheer pink veil",
      },
    ],
  },
  {
    slug: "gias-walima",
    client: "Gia’s Walima",
    itemName: "Gulnaar",
    lettering: ["Gul", "naar"],
    photo: {
      src: copperOnGardenSteps,
      alt: "Bride standing on garden steps at night in an embroidered copper outfit and dupatta, with a matching pouch",
    },
    secondLook: copperUnderFlowers,
    story: [
      "A walima under the lights, in a garden, after dark. Gia wanted an outfit that would glow in that setting, in one warm colour from head to toe.",
      "The cloth does most of the glowing. We chose a copper with a high shine that flashes pink in the folds, so the colour shifts as she walks. We cut it long and full, then layered it over a skirt in the same cloth that trails a little behind her.",
    ],
    storyContinued: [
      "If you look at the edges, you’ll find the same curve everywhere. The dupatta is scalloped, and so are the cuffs, the hem of the long shirt and the skirt below it. Each scallop is outlined in pale gold and filled with fine beadwork, with straight rows of gold running above.",
      "Between those borders we kept things lighter. Tiny gold sprigs are dotted over the copper, and the embroidery builds up again at the bodice, the sleeves and just above the hem. The dupatta is a sheer, softer shade of the same colour, and there’s a little drawstring pouch to match, with gold tassels.",
      "Gulnaar means pomegranate blossom, and it’s the name we gave this piece.",
    ],
    gallery: [
      {
        src: copperHoldingHands,
        alt: "Bride in the copper outfit holding hands with the groom on the garden steps",
      },
      {
        src: copperUnderFlowers,
        alt: "Bride and groom facing each other in front of an arch of white and yellow flowers",
      },
    ],
  },
];
