import { Archive } from "./_sections/archive";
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
        <Archive />
        <Consultation />
      </HomeReveal>
    </>
  );
}
