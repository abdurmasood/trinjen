import type { Metadata } from "next";
import { ManifestoReveal } from "./manifesto-reveal";
import "./manifesto.css";

export const metadata: Metadata = {
  title: "Trinjen By Saima | Manifesto",
  description:
      "Why we make bridal and evening wear slowly and by hand, and why quality always comes first at Trinjen.",
  alternates: { canonical: "/manifesto" },
};

// The reveal splits text at spaces only. Wrap any hyphenated or dashed word in a
// no-wrap span, or the browser may break there and shift lines when a reveal finishes.
export default function ManifestoPage() {
  return (
    <ManifestoReveal>
      <h1 className="manifesto-title">Our Manifesto</h1>

      <div className="manifesto-content">
          <p>
            We at Trinjen make bridal and evening wear by hand. Every piece is
            made to order for the woman who will wear it.
          </p>

          <p>
            Working this way is slow. Each piece has to be designed, sketched,
            embroidered and constructed, and we give every step the time it
            needs. We could work faster if we cared less about the details, but
            the details are what we love most about this work.
          </p>

          <blockquote className="manifesto-quote">
            For us quality always comes first.
          </blockquote>

          <p>
            We use fine silks, metallic threads and stones. We are careful about
            what we choose, because even the best embroidery can&apos;t save a
            piece made from poor cloth.
          </p>

          <p>
            The techniques we use are old. They were passed down to us by people
            who spent their lives getting them right, and we want to keep them in
            use.
          </p>

          <p>
            Before we make anything, we talk to you. We want to know what you
            like and where you will wear it. We hope you wear it for many years,
            and then give it to someone you love.
          </p>
        </div>
    </ManifestoReveal>
  );
}
