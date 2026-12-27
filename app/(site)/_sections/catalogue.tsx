import Image from "next/image";
import { CATALOGUE_PAGES } from "./catalogue-pages";
import { Magazine } from "./magazine";

export function Catalogue() {
  return (
    <section className="catalogue" id="catalogue">
      <h2 className="sr-only">Catalogue</h2>
      <Magazine pages={CATALOGUE_PAGES} />
      {/* The magazine needs scripts, so without them the pages sit in a row. */}
      <noscript>
        <div className="catalogue-row">
          {CATALOGUE_PAGES.map(({ src, alt }, index) => (
            <Image
              key={index}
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
