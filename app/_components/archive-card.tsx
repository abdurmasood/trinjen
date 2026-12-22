import Image from "next/image";
import { ButtonLink } from "./button-link";

export type ArchiveCardProps = {
  image: { src: string; alt: string };
  eyebrow: string;
  title: string;
  giantText: string[];
  caption: string;
  action: { label: string; href: string };
};

export function ArchiveCard({
  image,
  eyebrow,
  title,
  giantText,
  caption,
  action,
}: ArchiveCardProps) {
  return (
    <article className="archive-card">
      <div className="card-image-wrap">
        {/* Unoptimized so the photo is served exactly as supplied. */}
        <Image
          src={image.src}
          alt={image.alt}
          className="card-image"
          fill
          unoptimized
        />

        <div className="card-overlay-text">
          <div className="card-overlay-tiny">{eyebrow}</div>
          <div className="card-overlay-title">{title}</div>
        </div>

        <div className="card-giant-text">
          {giantText.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
      </div>
      <div className="card-caption">{caption}</div>
      <ButtonLink href={action.href}>{action.label}</ButtonLink>
    </article>
  );
}
