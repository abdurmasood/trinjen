import { ArchiveCard } from "@/app/_components/archive-card";
import { COMMISSIONS } from "../commissions/commissions";

export function Archive() {
  return (
    <section className="archive-section" id="commission">
      <h2 className="archive-title">Trinjen Spotlight</h2>
      <div className="archive-grid">
        {COMMISSIONS.map(({ slug, client, occasion, technique, photo }) => (
          <ArchiveCard
            key={slug}
            href={`/commissions/${slug}`}
            image={photo}
            title={client}
            detail={`${occasion}, ${technique}`}
          />
        ))}
      </div>
    </section>
  );
}
