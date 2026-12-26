import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

type ArchiveCardProps = {
  href: string;
  image: { src: StaticImageData; alt: string };
  title: string;
  detail: string;
};

export function ArchiveCard({ href, image, title, detail }: ArchiveCardProps) {
  return (
    <Link href={href} className="archive-card">
      <div className="card-image-wrap">
        {/* Unoptimized so the photo is served exactly as supplied. */}
        <Image
          src={image.src}
          alt={image.alt}
          className="card-image"
          fill
          unoptimized
        />
      </div>
      <h3 className="card-title">{title}</h3>
      <p className="card-detail">{detail}</p>
      <span className="micro-caps thread-link">View Commission</span>
    </Link>
  );
}
