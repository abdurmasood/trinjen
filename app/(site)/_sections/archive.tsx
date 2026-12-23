import { ArchiveCard, type ArchiveCardProps } from "@/app/_components/archive-card";

const ARCHIVE_CARDS: ArchiveCardProps[] = [
  {
    image: {
      src: "/images/zardozi.jpg",
      alt: "Intricate Zardozi embroidery detail",
    },
    eyebrow: "Our Manifesto",
    title: "Volume I: The Silk Route",
    giantText: ["ZAR", "DO", "ZI"],
    caption: "Commission, Volume I: The Bridal Trousseau",
    action: { label: "Book a Consultation", href: "#consultation" },
  },
  {
    image: {
      src: "/images/kundan.jpg",
      alt: "Heavy South Asian jewelry and draped fabric",
    },
    eyebrow: "A Study in Weight",
    title: "Volume II: The Gold Thread",
    giantText: ["KUN", "DAN"],
    caption: "Commission, Volume II: The Evening Form",
    action: { label: "Book a Consultation", href: "#consultation" },
  },
];

export function Archive() {
  return (
    <section className="archive-section" id="commission">
      {ARCHIVE_CARDS.map((card) => (
        <ArchiveCard key={card.title} {...card} />
      ))}
    </section>
  );
}
