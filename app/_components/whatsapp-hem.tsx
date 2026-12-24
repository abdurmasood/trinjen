"use client";

import { useCallback, useId, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useLenis } from "lenis/react";
import { foldHem, HEM_SIZES, hemSizeAtScroll } from "./hem-fold";
import { whatsappLink } from "./whatsapp-link";
import "./whatsapp-hem.css";

gsap.registerPlugin(useGSAP);

const OPENING_SECONDS = 1.3;
const HOVER_SECONDS = 0.65;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** The hero's bottom-right corner, turned back like cotton on a tailor's table; opens WhatsApp. */
export function WhatsappHem() {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const id = useId();
  // Rendered at rest, so that it also works before or without scripts.
  const [size, setSize] = useState(HEM_SIZES.desktop.rest);
  const fold = foldHem(size);
  // The size before scrolling folds it shut. Only this is animated, so nothing can reopen a shut hem.
  const unscrolledRef = useRef({ size: HEM_SIZES.desktop.rest });

  const draw = useCallback(() => {
    const hero = linkRef.current?.parentElement;
    if (!hero) return;
    const scrolled = window.matchMedia(REDUCED_MOTION).matches ? 0 : window.scrollY;
    setSize(hemSizeAtScroll(unscrolledRef.current.size, scrolled, hero.clientHeight));
  }, []);

  useLenis(draw);

  useGSAP(() => {
    const link = linkRef.current;
    if (!link) return;

    const phone = window.matchMedia("(max-width: 600px)");
    const reducedMotion = window.matchMedia(REDUCED_MOTION);
    const sizes = () => (phone.matches ? HEM_SIZES.phone : HEM_SIZES.desktop);
    const current = unscrolledRef.current;
    current.size = sizes().rest;
    const foldTo = (target: number, seconds: number) => {
      gsap.to(current, {
        size: target,
        duration: reducedMotion.matches ? 0 : seconds,
        ease: "power2.out",
        overwrite: true,
        onUpdate: draw,
      });
    };

    // The stylesheet hides the hem until its cue. If that has already passed, leave it at rest.
    if (getComputedStyle(link).visibility === "hidden") current.size = 0;
    draw();

    const open = () => foldTo(sizes().rest, OPENING_SECONDS);
    const lift = () => foldTo(sizes().open, HOVER_SECONDS);
    const settle = () => foldTo(sizes().rest, HOVER_SECONDS);
    const liftOnKeyboardFocus = () => {
      if (link.matches(":focus-visible")) lift();
    };

    link.addEventListener("animationend", open);
    link.addEventListener("pointerenter", lift);
    link.addEventListener("pointerleave", settle);
    link.addEventListener("focus", liftOnKeyboardFocus);
    link.addEventListener("blur", settle);
    phone.addEventListener("change", settle);
    window.addEventListener("resize", draw);
    return () => {
      link.removeEventListener("animationend", open);
      link.removeEventListener("pointerenter", lift);
      link.removeEventListener("pointerleave", settle);
      link.removeEventListener("focus", liftOnKeyboardFocus);
      link.removeEventListener("blur", settle);
      phone.removeEventListener("change", settle);
      window.removeEventListener("resize", draw);
      gsap.killTweensOf(current);
    };
  });

  return (
    <a
      ref={linkRef}
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-hem"
      style={{ width: size, height: size }}
      inert={size === 0}
    >
      <svg className="cloth" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`${id}-shade`} gradientUnits="userSpaceOnUse" x2={size * 0.52} y2={size * 0.52}>
            <stop stopOpacity="0" />
            <stop offset="0.62" stopOpacity="0.02" />
            <stop offset="0.86" stopOpacity="0.2" />
            <stop offset="1" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient
            id={`${id}-fade`}
            gradientUnits="userSpaceOnUse"
            x1={size * 0.5}
            y1={size * 0.5}
            x2={size * 0.71}
            y2={size * 0.71}
          >
            <stop stopOpacity="1" />
            <stop offset="0.3" stopOpacity="0.62" />
            <stop offset="0.65" stopOpacity="0.2" />
            <stop offset="1" stopOpacity="0" />
          </linearGradient>
          <pattern id={`${id}-cotton`} width="190" height="190" patternUnits="userSpaceOnUse">
            <image href="/images/cotton.webp" width="190" height="190" />
          </pattern>
          {/* Roughens the outline, then lets the cloth show through in specks. */}
          <filter id={`${id}-chalk`} x="-5%" y="-20%" width="110%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="4" result="grain" />
            <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.6" result="rough" />
            <feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -5 3.8" result="specks" />
            <feComposite in="rough" in2="specks" operator="in" />
          </filter>
          <clipPath id={`${id}-page`}>
            <path d={fold.page} />
          </clipPath>
          <clipPath id={`${id}-flap`}>
            <path d={fold.flap} />
          </clipPath>
        </defs>
        <path d={fold.page} className="page" />
        <g clipPath={`url(#${id}-page)`}>
          <path d={fold.farShadow} className="far-shadow" fill={`url(#${id}-fade)`} />
          <path d={fold.nearShadow} className="near-shadow" />
        </g>
        <path d={fold.flap} className="flap" />
        <path d={fold.flap} fill={`url(#${id}-cotton)`} />
        <g clipPath={`url(#${id}-flap)`}>
          <path d={fold.crease} className="crease" />
          <path d={fold.softCrease} className="soft-crease" />
          <path d={fold.flap} fill={`url(#${id}-shade)`} />
          <path d="M9 14 19 4M9 4l10 10" className="chalk-mark" filter={`url(#${id}-chalk)`} />
          <path d={fold.tacking} className="thread-shadow" />
          <path d={fold.tacking} className="thread" />
          <path d={fold.tacking} className="thread-shine" />
        </g>
      </svg>
      {/* Clipped to the cloth, so the fold uncovers it as if it were written there. */}
      <span className="writing" style={{ clipPath: `path("${fold.flap}")` }}>
        <span className="chalk" style={{ filter: `url(#${id}-chalk)` }}>
          <span className="title">Chat with us</span> <span className="micro-caps">On WhatsApp</span>
          <svg className="underline" viewBox="0 0 94 7" aria-hidden="true" focusable="false">
            <path d="M1 5C36 1 66 4 93 1.500" />
          </svg>
        </span>
      </span>
    </a>
  );
}
