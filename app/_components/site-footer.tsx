"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Country } from "@/components/fabricui/globe";
import { FooterGlobe } from "./footer-globe";
import { PinThread } from "./pin-thread";

const LAHORE: Country = { code: "PK-PB", name: "Lahore", lat: 31.5, lng: 74.3 };
const LONDON: Country = { code: "GB", name: "London", lat: 51.5, lng: -0.1 };
const KARACHI: Country = { code: "PK-SD", name: "Karachi", lat: 24.86, lng: 67.0 };
const ISLAMABAD: Country = { code: "PK-IS", name: "Islamabad", lat: 33.69, lng: 73.05 };

const FULLY_BOOKED_CODES = new Set([ISLAMABAD.code]);

function availability(code: string) {
  return FULLY_BOOKED_CODES.has(code) ? "Fully booked" : "Taking orders";
}

const LISTED_LOCATIONS = [LAHORE, KARACHI, ISLAMABAD, LONDON];
/**
 * The listed order backwards. Each city stays next to the one it follows, so the
 * globe never passes a third on the way, and dragging east from London heads east.
 */
const GLOBE_LOCATIONS = [LONDON, ISLAMABAD, KARACHI, LAHORE];

/** The turn, thread and tag take about two seconds; the rest is time to read. */
const CITY_DWELL_MS = 5000;

function nextLocationCode(code: string) {
  const index = LISTED_LOCATIONS.findIndex((location) => location.code === code);
  return LISTED_LOCATIONS[(index + 1) % LISTED_LOCATIONS.length].code;
}

/** Moving on now would pull the globe from someone's hand, or ignore their settings. */
function shouldHoldCity(stage: HTMLElement) {
  return (
    document.hidden ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    stage.querySelector("[data-dragging], .footer-city:focus-visible") !== null
  );
}

function FooterHeading({ children }: { children: ReactNode }) {
  return <div className="micro-caps mb-[8px] text-(--fabric-text-mid)">{children}</div>;
}

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="micro-caps nav-link">
      {children}
    </Link>
  );
}

export function SiteFooter() {
  const [locationCode, setLocationCode] = useState(LAHORE.code);
  const stageRef = useRef<HTMLDivElement>(null);

  // Keyed on the city, so one the visitor picks gets its full time too.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let timer: number | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearInterval(timer);
        if (!entry.isIntersecting) return;
        timer = window.setInterval(() => {
          if (!shouldHoldCity(stage)) setLocationCode(nextLocationCode);
        }, CITY_DWELL_MS);
      },
      { threshold: 0.4 },
    );
    observer.observe(stage);

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [locationCode]);

  return (
    <footer className="site-footer" id="contact">
      <div className="footer-stage" ref={stageRef}>
        <div className="footer-cities" role="group" aria-label="Our cities">
          {LISTED_LOCATIONS.map(({ code, name }) => (
            <button
              key={code}
              type="button"
              className="footer-city"
              aria-label={`${name}, ${availability(code).toLowerCase()}`}
              aria-pressed={code === locationCode}
              onClick={() => setLocationCode(code)}
            >
              {name}
            </button>
          ))}
        </div>
        <FooterGlobe
          places={GLOBE_LOCATIONS}
          value={locationCode}
          onValueChange={setLocationCode}
        />
        <PinThread cityCode={locationCode} tag={availability(locationCode)} />
      </div>
      <div className="footer-links">
        <div className="footer-col">
          <FooterHeading>Inquiries</FooterHeading>
          <FooterLink href="mailto:help@trinjen.com">help@trinjen.com</FooterLink>
          <FooterLink href="mailto:press@trinjen.com">press@trinjen.com</FooterLink>
        </div>
        <div className="footer-col">
          <FooterHeading>Legal</FooterHeading>
          <FooterLink href="/terms">Terms of Service</FooterLink>
          <FooterLink href="/privacy">Privacy Policy</FooterLink>
          <div className="micro-caps">© 2024 Trinjen By Saima</div>
        </div>
      </div>
    </footer>
  );
}
