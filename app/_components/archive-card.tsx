import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

type ArchiveCardProps = {
  href: string;
  image: { src: StaticImageData; alt: string };
  /** Shown in place of the first photo on hover or keyboard focus. */
  secondImage?: StaticImageData;
  title: string;
  detail: string;
};

const PHOTO_SIZES = "(max-width: 600px) 76vw, (max-width: 900px) 38vw, 33vw";

export function ArchiveCard({ href, image, secondImage, title, detail }: ArchiveCardProps) {
  return (
    <Link href={href} className="archive-card">
      <div className="card-image-wrap">
        <Image
          src={image.src}
          alt={image.alt}
          className="card-image"
          fill
          sizes={PHOTO_SIZES}
        />
        {secondImage && (
          <Image
            src={secondImage}
            alt=""
            className="card-image card-image-second"
            fill
            sizes={PHOTO_SIZES}
          />
        )}
      </div>
      <h3 className="card-title">{title}</h3>
      <p className="card-detail">{detail}</p>
      <span className="micro-caps thread-link">View Piece</span>
    </Link>
  );
}
