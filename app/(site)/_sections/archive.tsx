import { ArchiveCard } from "@/app/_components/archive-card";
import { CLIENT_PIECES } from "../pieces/client-pieces";
import { SpotlightRail } from "./spotlight-rail";

export function Archive() {
  return (
    <section className="archive-section" id="pieces">
      <SpotlightRail title="Client Spotlight">
        {CLIENT_PIECES.map(({ slug, client, itemName, photo, secondLook }) => (
          <ArchiveCard
            key={slug}
            href={`/pieces/${slug}`}
            image={photo}
            secondImage={secondLook}
            title={client}
            detail={itemName}
          />
        ))}
      </SpotlightRail>
    </section>
  );
}
