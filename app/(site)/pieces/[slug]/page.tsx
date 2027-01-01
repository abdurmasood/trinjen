import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TrackedLink } from "@/app/_components/tracked-link";
import { whatsappLink } from "@/app/_components/whatsapp-link";
import { CLIENT_PIECES, type ClientPiece } from "../client-pieces";
import "./piece.css";

type PiecePageProps = PageProps<"/pieces/[slug]">;

// These follow the photo widths in piece.css.
const LEAD_SIZES = "(max-width: 880px) 100vw, 880px";
const GALLERY_SIZES =
  "(max-width: 900px) 100vw, (max-width: 1600px) 50vw, 800px";

export function generateStaticParams() {
  return CLIENT_PIECES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PiecePageProps): Promise<Metadata> {
  const { slug } = await params;
  const piece = CLIENT_PIECES.find((item) => item.slug === slug);

  if (!piece) return {};

  return {
    title: `Trinjen By Saima | ${piece.client}`,
    // Placeholder content. Once it's real, remove this and add to the sitemap.
    robots: { index: false },
  };
}

// The slug is read inside the boundary so every piece link can share one
// prefetched shell. generateStaticParams alone doesn't allow that.
export default function PiecePage({ params }: PiecePageProps) {
  return (
    <Suspense fallback={<PieceSkeleton />}>
      <PieceArticle params={params} />
    </Suspense>
  );
}

function PieceSkeleton() {
  return (
    <div className="piece-page piece-skeleton">
      <p className="sr-only">Loading piece</p>
      <div className="piece-header" aria-hidden="true">
        <div className="piece-lettering">
          <span>&nbsp;</span>
          <span>&nbsp;</span>
        </div>
        <p>&nbsp;</p>
      </div>
      <div className="piece-photo piece-lead" />
    </div>
  );
}

async function PieceArticle({
  params,
}: Pick<PiecePageProps, "params">) {
  const { slug } = await params;
  const piece = CLIENT_PIECES.find((item) => item.slug === slug);
  if (!piece) notFound();

  return (
    <article className="piece-page">
      <header className="piece-header">
        <h1>
          <span className="sr-only">{piece.itemName}</span>
          <span className="piece-lettering" aria-hidden="true">
            {piece.lettering.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </span>
        </h1>
        <p>{piece.client}</p>
      </header>

      <div className="piece-photo piece-lead">
        <Image
          src={piece.photo.src}
          alt={piece.photo.alt}
          fill
          sizes={LEAD_SIZES}
          loading="eager"
          fetchPriority="high"
          placeholder="blur"
        />
      </div>

      <PieceStory paragraphs={piece.story} />

      {piece.storyContinued ? (
        <>
          <PieceGallery photos={piece.gallery.slice(0, 2)} />
          <PieceStory paragraphs={piece.storyContinued} />
          {piece.gallery.length > 2 && (
            <PieceGallery photos={piece.gallery.slice(2)} />
          )}
        </>
      ) : (
        <PieceGallery photos={piece.gallery} />
      )}

      <section className="piece-invitation">
        <h2>Begin your own piece</h2>
        <TrackedLink
          event="appointment_booking_clicked"
          properties={{ placement: "piece_page", piece_slug: slug }}
          href={whatsappLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="piece-booking"
          aria-label="Book an Appointment on WhatsApp"
        >
          Book an Appointment
        </TrackedLink>
        <Link href="/#pieces" className="micro-caps thread-link">
          All Pieces
        </Link>
      </section>
    </article>
  );
}

function PieceStory({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="piece-story">
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </div>
  );
}

function PieceGallery({ photos }: { photos: ClientPiece["gallery"] }) {
  return (
    <div className="piece-gallery">
      {photos.map((photo) => (
        <div key={photo.src.src} className="piece-photo">
          {/* Loaded before it's scrolled to, but after the lead photo. */}
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes={GALLERY_SIZES}
            loading="eager"
            fetchPriority="low"
            placeholder="blur"
          />
        </div>
      ))}
    </div>
  );
}
