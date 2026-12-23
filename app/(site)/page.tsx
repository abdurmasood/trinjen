import { Archive } from "./_sections/archive";
import { Consultation } from "./_sections/consultation";
import { Hero } from "./_sections/hero";
import { HomeReveal } from "./_sections/home-reveal";
import { Manifesto } from "./_sections/manifesto";

export default function HomePage() {
  return (
    <>
      <Hero />
      <HomeReveal>
        <Manifesto />
        <Archive />
        <Consultation />
      </HomeReveal>
    </>
  );
}
