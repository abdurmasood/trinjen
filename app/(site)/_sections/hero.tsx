import Image from "next/image";
import mehndi from "@/public/images/hero/mehndi.jpg";
import mirror from "@/public/images/hero/mirror.jpg";
import tikka from "@/public/images/hero/tikka.jpg";
import { WhatsappButton } from "@/app/_components/whatsapp-button";

// Stand-ins until there is hero footage again; HeroVideo is kept for that.
// Phones only show the middle one, so the others ask for the smallest file there.
const HERO_STILLS = [
  // Landscape, so filling the panel's height makes it 1.5x as wide as the screen is tall.
  { image: tikka, sizes: "(max-width: 600px) 1px, 150vh" },
  { image: mirror, sizes: "(max-width: 600px) 100vw, 34vw", isMain: true },
  {
    image: mehndi,
    sizes: "(max-width: 600px) 1px, 34vw",
    position: "10% 50%", // she sits left of centre; keeps both hands in frame
  },
];

export function Hero() {
  return (
    <header className="hero">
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
    </header>
  );
}
