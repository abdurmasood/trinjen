"use client";

import { useLenis } from "lenis/react";
import { useEffect } from "react";
import { steadyLenis } from "./steady-clock";

/** Runs Lenis on an even clock, so its glide doesn't shake. */
export function SteadyScroll() {
  const lenis = useLenis();
  useEffect(() => (lenis ? steadyLenis(lenis) : undefined), [lenis]);
  return null;
}
