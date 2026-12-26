"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { keepHeroHeight } from "./hero-height";

type HeroFrameProps = { children: ReactNode };

export function HeroFrame({ children }: HeroFrameProps) {
  const heroRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (heroRef.current) return keepHeroHeight(heroRef.current);
  }, []);

  return (
    <header ref={heroRef} className="hero">
      {children}
    </header>
  );
}
