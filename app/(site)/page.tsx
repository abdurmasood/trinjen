import { Consultation } from "./_sections/consultation";
import { Hero } from "./_sections/hero";
import { HomeEntrance } from "./_sections/home-entrance";
import { HomeReveal } from "./_sections/home-reveal";
import { Manifesto } from "./_sections/manifesto";

export default function HomePage() {
  return (
    <>
      <HomeEntrance>
        <Hero />
      </HomeEntrance>
      <HomeReveal>
        <Manifesto />
        {/* The Spotlight (_sections/archive.tsx) goes here once it has real photos. */}
        <Consultation />
      </HomeReveal>
    </>
  );
}
