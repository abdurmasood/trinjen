import Image from "next/image";
import { LiquidArrowLink } from "@/app/_components/liquid-arrow-link";
import bride from "@/public/images/hero/bride.jpg";
import forest from "@/public/images/hero/forest.jpg";
import lace from "@/public/images/hero/lace.jpg";

// Stand-ins until there is hero footage again; HeroVideo is kept for that.
// Phones only show the middle one, so the others ask for the smallest file there.
const HERO_STILLS = [
  { image: forest, sizes: "(max-width: 600px) 1px, 34vw" },
  { image: bride, sizes: "(max-width: 600px) 100vw, 34vw", isMain: true },
  { image: lace, sizes: "(max-width: 600px) 1px, 34vw" },
];

export function Hero() {
  return (
    <header className="hero">
      {HERO_STILLS.map(({ image, sizes, isMain }) => (
        <div key={image.src} className="hero-panel">
          <Image
            src={image}
            alt=""
            fill
            sizes={sizes}
            loading="eager"
            fetchPriority={isMain ? "high" : undefined}
            className="hero-still"
          />
        </div>
      ))}
      <h1 className="hero-line">
        <span>Couture,</span> <span>unhurried.</span>
      </h1>
      <div className="hero-action">
        <LiquidArrowLink href="/#consultation" className="micro-caps">
          Talk To Us
        </LiquidArrowLink>
      </div>
    </header>
  );
}
