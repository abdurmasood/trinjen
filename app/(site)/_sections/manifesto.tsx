import Link from "next/link";

export function Manifesto() {
  return (
    <section className="manifesto" id="atelier">
      <p>
        We at Trinjen believe in great craft. All our pieces are hand crafted with extreme precision and obsessive attention to detail. For us quality always comes first.
      </p>
      <Link href="/manifesto" className="micro-caps thread-link">
        Read Our Manifesto
      </Link>
    </section>
  );
}
