import type { Metadata } from "next";
import { ManifestoReveal } from "./manifesto-reveal";
import "./manifesto.css";

export const metadata: Metadata = {
  title: "Trinjen By Saima | Manifesto",
  description:
    "Why Trinjen By Saima makes couture slowly: time-honored techniques, fine silks and metallic threads, and a dialogue behind every commission.",
  alternates: { canonical: "/manifesto" },
};

// The reveal splits text at spaces only. The no-wrap spans stop the browser from
// breaking at a hyphen or dash, which would shift lines when a reveal finishes.
export default function ManifestoPage() {
  return (
    <ManifestoReveal>
      <h1 className="manifesto-title">Our Manifesto</h1>

      <div className="manifesto-content">
        <p>
          Trinjen is not a brand; it is a repository of heritage. We believe
          that true luxury lies in the preservation of{" "}
          <span className="whitespace-nowrap">time-honored</span> techniques,
          the obsessive attention to detail, and the profound connection between
          the maker and the wearer.
        </p>

        <p>
          We stand against the ephemeral nature of modern fashion. Our garments
          are not produced; they are cultivated. They are artifacts meant to
          transcend seasons and generations, carrying within their threads the
          stories of the artisans who crafted them and the women who inhabit
          them.
        </p>

        <blockquote className="manifesto-quote">
          &quot;We sculpt heritage into silken architecture, mapping the
          topography of tradition onto the modern form through obsessive,
          unhurried handcraft.&quot;
        </blockquote>

        <p>
          Every commission is a{" "}
          <span className="whitespace-nowrap">dialogue—a</span> careful
          translation of individual
          essence into sartorial form. We source the finest silks, the most
          intricate metallic threads, and the purest stones, but our most
          valuable material is time. The time taken to conceptualize, to sketch,
          to embroider, and to construct.
        </p>

        <p>
          In an era of relentless acceleration, Trinjen chooses the deliberate
          pace of perfection. We are a sanctuary for the artisan and a
          destination for those who seek to wear not just clothes, but legacy.
        </p>
      </div>
    </ManifestoReveal>
  );
}
