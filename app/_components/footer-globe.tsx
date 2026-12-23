"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { Country } from "@/components/fabricui/globe";

const Globe = dynamic(
  () => import("@/components/fabricui/globe").then((module) => module.Globe),
  { ssr: false },
);

type FooterGlobeProps = {
  places: Country[];
  value: string;
  onValueChange: (code: string) => void;
};

/**
 * The half globe that closes the page. Working out its dots is heavy, so it
 * waits until the footer is near and leaves the home entrance undisturbed.
 */
export function FooterGlobe({ places, value, onValueChange }: FooterGlobeProps) {
  const root = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: "600px" },
    );
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} className="footer-globe">
      {isNear && (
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
