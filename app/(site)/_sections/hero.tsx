import Image from "next/image";
import portraitFromAbove from "@/public/images/hero/bride-portrait-from-above-square.jpg";
import seatedBelowMirror from "@/public/images/hero/bride-seated-below-mirror.jpg";
import seatedWithHenna from "@/public/images/hero/bride-seated-with-henna.jpg";
import { WhatsappButton } from "@/app/_components/whatsapp-button";
import { HeroFrame } from "./hero-frame";

// Stand-ins until there is hero footage again; HeroVideo is kept for that.
// Phones and upright tablets only show the middle one, so the others ask for the
// smallest file there. Same condition as the hero's in globals.css.
const heroSizes = (onePanel: string, threePanels: string) =>
  `(max-width: 600px) ${onePanel}, (max-width: 1100px) and (orientation: portrait) ${onePanel}, ${threePanels}`;

const HERO_STILLS = [
  // Square, so filling the panel's height makes it as wide as the screen is tall.
  // Cropped from the landscape original around .hero-still's 58%, to match its framing.
  { image: portraitFromAbove, sizes: heroSizes("1px", "100vh") },
  { image: seatedBelowMirror, sizes: heroSizes("100vw", "34vw"), isMain: true },
  {
    image: seatedWithHenna,
    sizes: heroSizes("1px", "34vw"),
    position: "10% 50%", // she sits left of centre; keeps both hands in frame
  },
];

export function Hero() {
  return (
    <HeroFrame>
      {HERO_STILLS.map(({ image, sizes, isMain, position }) => (
        <div key={image.src} className="hero-panel">
          <Image
            src={image}
            alt=""
            fill
            sizes={sizes}
            loading="eager"
            fetchPriority={isMain ? "high" : undefined}
            className="hero-still"
            style={{ objectPosition: position }}
          />
        </div>
      ))}
      <h1 className="hero-line">
        <span>Couture,</span> <span>unhurried.</span>
      </h1>
      <WhatsappButton />
    </HeroFrame>
  );
}
