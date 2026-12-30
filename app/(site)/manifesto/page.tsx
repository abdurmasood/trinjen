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
            At Trinjen, every piece is made by hand. From the first sketch to the final stitch, each garment is thoughtfully designed, embroidered, and constructed to last.
          </p>
            
          <p>
            We know how frustrating it is when quality is sacrificed for higher margins. We choose a different path: no shortcuts, just considered craftsmanship and attention to detail at every step.
          </p>
          <p>  
            Because the little things make a piece feel special and help it stand the test of time. We want every customer to feel truly unique in a Trinjen garment, made for the moments that matter.
          </p>

          <blockquote className="manifesto-quote">
            Four values guide everything we make: Craftsmanship, Heritage, Care and Integrity.
          </blockquote>

          <p>
            We use fine silks, metallic threads and stones. We are careful about
            what we choose, because even the best embroidery can&apos;t save a
            piece made from poor cloth.
          </p>

          <p>
            The techniques we use are old. They were passed down to us by people
            who spent their lives getting them right, We’re proud to carry that knowledge forward and keep these traditions alive.
          </p>

          <p>
            Before we begin, we talk with you. We learn what you love and where you’ll wear your piece, so we can make something that feels truly yours. We hope you’ll treasure it for years, then pass it on to someone you love.
          </p>
        </div>
    </ManifestoReveal>
  );
}
