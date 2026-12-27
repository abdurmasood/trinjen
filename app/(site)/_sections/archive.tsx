import { ArchiveCard } from "@/app/_components/archive-card";
import { CLIENT_PIECES } from "../pieces/client-pieces";

export function Archive() {
  return (
    <section className="archive-section" id="pieces">
      <h2 className="archive-title">Client Spotlight</h2>
      <div className="archive-grid">
        {CLIENT_PIECES.map(({ slug, client, itemName, photo }) => (
          <ArchiveCard
            key={slug}
            href={`/pieces/${slug}`}
            image={photo}
            title={client}
            detail={itemName}
          />
        ))}
      </div>
    </section>
  );
}
