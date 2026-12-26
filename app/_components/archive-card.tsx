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
        <Image
          src={image.src}
          alt={image.alt}
          className="card-image"
          fill
          sizes="(max-width: 900px) 100vw, 30vw"
        />
      </div>
      <h3 className="card-title">{title}</h3>
      <p className="card-detail">{detail}</p>
      <span className="micro-caps thread-link">View Commission</span>
    </Link>
  );
}
