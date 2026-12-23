"use client";

import { useEffect, useRef } from "react";

/** A looping background video that holds still for visitors who prefer reduced motion. */
export function HeroVideo({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const pauseIfReduced = () => {
      if (reducedMotion.matches) video.pause();
    };
    const followPreference = () => {
      if (reducedMotion.matches) video.pause();
      // Rejects if the browser blocks autoplay or the video can't load. Either
      // way it stays still, as it would without this component.
      else video.play().catch(() => {});
    };

    pauseIfReduced();
    video.addEventListener("play", pauseIfReduced);
    reducedMotion.addEventListener("change", followPreference);
    return () => {
      video.removeEventListener("play", pauseIfReduced);
      reducedMotion.removeEventListener("change", followPreference);
    };
  }, []);

  return (
    <video ref={videoRef} className="hero-video" autoPlay loop muted playsInline>
      <source src={src} type="video/mp4" />
    </video>
  );
}
