"use client";

import { useEffect, useRef, useState } from "react";
import type { Country, Globe as GlobeComponent } from "@/components/fabricui/globe";
import { offerHeavyWork } from "./heavy-work";
import { buildWhenQuiet } from "./build-when-quiet";

const loadGlobe = () => import("@/components/fabricui/globe");

type FooterGlobeProps = {
  places: Country[];
  value: string;
  onValueChange: (code: string) => void;
};

/**
 * The half globe that closes the page. Working out its dots is heavy enough to
 * catch on a scroll, so it is done during the home entrance, or else once nobody
 * is scrolling. Near the footer, a brief pause is enough.
 */
export function FooterGlobe({ places, value, onValueChange }: FooterGlobeProps) {
  const root = useRef<HTMLDivElement>(null);
  const onBuiltRef = useRef<() => void>(undefined);
  const [Globe, setGlobe] = useState<typeof GlobeComponent>();

  useEffect(() => {
    if (Globe || !root.current) return;
    let isActive = true;
    // Without the globe the footer still works, so a failed download is let go.
    const build = () =>
      loadGlobe().then(
        (module) => isActive && setGlobe(() => module.Globe),
        () => undefined,
      );

    const work = {
      download: loadGlobe,
      build: () =>
        new Promise<void>((resolve) => {
          onBuiltRef.current = resolve;
          build();
        }),
    };
    const withdraw = offerHeavyWork(work);
    const quiet = buildWhenQuiet(work);
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && quiet.hurry(),
      { rootMargin: "600px" },
    );
    observer.observe(root.current);
    return () => {
      isActive = false;
      withdraw();
      quiet.stop();
      observer.disconnect();
    };
  }, [Globe]);

  useEffect(() => {
    if (!Globe) return;
    // It measures and draws itself in the next frame, so that has to pass too.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => onBuiltRef.current?.()),
    );
  }, [Globe]);

  return (
    <div ref={root} className="footer-globe">
      {Globe && (
        <Globe
          layout="dome"
          sound={false}
          label="Locations"
          countries={places}
          value={value}
          onValueChange={onValueChange}
        />
      )}
    </div>
  );
}
