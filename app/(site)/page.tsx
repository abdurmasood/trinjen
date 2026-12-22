import { Archive } from "./_sections/archive";
import { Hero } from "./_sections/hero";
import { Manifesto } from "./_sections/manifesto";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Manifesto />
      <Archive />
    </>
  );
}
