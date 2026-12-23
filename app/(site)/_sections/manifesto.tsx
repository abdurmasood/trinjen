import Link from "next/link";

export function Manifesto() {
  return (
    <section className="manifesto" id="atelier">
      <p>
        We do not produce garments. We sculpt heritage into silken architecture,
        mapping the topography of tradition onto the modern form through
        obsessive, unhurried handcraft.
      </p>
      <Link
        href="/manifesto"
        className="micro-caps nav-link border-b border-obsidian pb-[2px]"
      >
        Read Our Manifesto
      </Link>
    </section>
  );
}
