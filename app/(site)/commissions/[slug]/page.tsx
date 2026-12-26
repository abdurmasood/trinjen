import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { COMMISSIONS } from "../commissions";
import "./commission.css";

type CommissionPageProps = PageProps<"/commissions/[slug]">;

export function generateStaticParams() {
  return COMMISSIONS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: CommissionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const commission = COMMISSIONS.find((item) => item.slug === slug);

  if (!commission) return {};

  return {
    title: `Trinjen By Saima | ${commission.client}`,
    // Placeholder content. Once it's real, remove this and add to the sitemap.
    robots: { index: false },
  };
}

// The slug is read inside the boundary so every commission link can share one
// prefetched shell. generateStaticParams alone doesn't allow that.
export default function CommissionPage({ params }: CommissionPageProps) {
  return (
    <Suspense fallback={<CommissionSkeleton />}>
      <CommissionArticle params={params} />
    </Suspense>
  );
}

function CommissionSkeleton() {
  return (
    <div className="commission-page commission-skeleton">
      <p className="sr-only">Loading commission</p>
      <div className="commission-header" aria-hidden="true">
        <div className="commission-lettering">
          <span>&nbsp;</span>
          <span>&nbsp;</span>
        </div>
        <p>&nbsp;</p>
      </div>
      <div className="commission-photo commission-lead" />
    </div>
  );
}

async function CommissionArticle({
  params,
}: Pick<CommissionPageProps, "params">) {
  const { slug } = await params;
  const index = COMMISSIONS.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();

  const commission = COMMISSIONS[index];
  const next = COMMISSIONS[(index + 1) % COMMISSIONS.length];

  return (
    <article className="commission-page">
      <header className="commission-header">
        <h1>
          <span className="sr-only">{commission.technique}</span>
          <span className="commission-lettering" aria-hidden="true">
            {commission.lettering.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </span>
        </h1>
        <p>
          {commission.client}, {commission.occasion}
        </p>
      </header>

      {/* Unoptimized, as on the homepage, so photos are served as supplied. */}
      <div className="commission-photo commission-lead">
        <Image
          src={commission.photo.src}
          alt={commission.photo.alt}
          fill
          unoptimized
          loading="eager"
        />
      </div>

      <div className="commission-story">
        {commission.story.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <div className="commission-gallery">
        {commission.gallery.map((photo) => (
          <div key={photo.src} className="commission-photo">
            <Image src={photo.src} alt={photo.alt} fill unoptimized />
          </div>
        ))}
      </div>

      <nav className="commission-next" aria-label="More commissions">
        <p>{next.client}</p>
        <Link
          href={`/commissions/${next.slug}`}
          className="micro-caps thread-link"
        >
          Next Commission
        </Link>
      </nav>
    </article>
  );
}
