import Image from "next/image";
import { CATALOGUE_PAGES } from "./catalogue-pages";
import { Magazine } from "./magazine";

export function Catalogue() {
  return (
    <section className="catalogue" id="catalogue">
      <hgroup className="catalogue-heading">
        <h2 className="catalogue-title">The Catalogue</h2>
        <p className="catalogue-line">Pieces designed and handmade by Saima.</p>
      </hgroup>
      <Magazine pages={CATALOGUE_PAGES} />
      {/* The magazine needs scripts, so without them the pages sit in a row. */}
      <noscript>
        <div className="catalogue-row">
          {CATALOGUE_PAGES.map(({ src, alt }) => (
            <Image
              key={src}
              src={src}
              alt={alt}
              width={1200}
              height={1652}
              unoptimized
            />
          ))}
        </div>
      </noscript>
    </section>
  );
}
