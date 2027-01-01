"use client";

import Link from "next/link";
import posthog from "posthog-js";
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

/** Counted from the pin landing. The thread and tag take about a second; the rest is time to read. */
const CITY_DWELL_MS = 4000;

/** The pin stands 50% (desktop) to 58% (phone) down the globe, so by here it's on screen. */
const PIN_VISIBLE_RATIO = 0.6;

function nextLocationCode(code: string) {
  const index = LISTED_LOCATIONS.findIndex((location) => location.code === code);
  return LISTED_LOCATIONS[(index + 1) % LISTED_LOCATIONS.length].code;
}

/**
 * Moving on now would pull the globe from someone's hand, or ignore their settings.
 * Phones stay put too: a spin every few seconds is steady work for a small processor.
 */
function shouldHoldCity(stage: HTMLElement) {
  return (
    document.hidden ||
    window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 600px)").matches ||
    stage.querySelector("[data-dragging], .footer-city:focus-visible") !== null
  );
}

function FooterHeading({ children }: { children: ReactNode }) {
  return <div className="micro-caps mb-[8px] text-(--fabric-text-mid)">{children}</div>;
}

type FooterLinkProps = { href: string; children: ReactNode; onClick?: () => void };

function FooterLink({ href, children, onClick }: FooterLinkProps) {
  return (
    <Link href={href} className="micro-caps nav-link" onClick={onClick}>
      {children}
    </Link>
  );
}

export function SiteFooter() {
  const [locationCode, setLocationCode] = useState(LAHORE.code);
  const [isPinDown, setIsPinDown] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  // The globe loads late and announces landing only through this attribute.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new MutationObserver(() =>
      setIsPinDown(stage.querySelector(".glb[data-settled]") !== null),
    );
    observer.observe(stage, { subtree: true, childList: true, attributeFilter: ["data-settled"] });
    return () => observer.disconnect();
  }, []);

  // Starts over on every landing, so a city always gets its full time after the globe is turned.
  useEffect(() => {
    const stage = stageRef.current;
    const globe = stage?.querySelector(".footer-globe");
    if (!isPinDown || !stage || !globe) return;

    let timer: number | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearInterval(timer);
        if (!entry.isIntersecting) return;
        timer = window.setInterval(() => {
          if (!shouldHoldCity(stage)) setLocationCode(nextLocationCode);
        }, CITY_DWELL_MS);
      },
      { threshold: PIN_VISIBLE_RATIO },
    );
    observer.observe(globe);

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [locationCode, isPinDown]);

  function captureCity(code: string, method: "button" | "globe") {
    posthog.capture("footer_city_selected", {
      city_name: LISTED_LOCATIONS.find((location) => location.code === code)?.name,
      availability: availability(code),
      method,
    });
  }

  function turnedByGlobe(code: string) {
    // The globe also reports the automatic turns, which already match the chosen city.
    if (code !== locationCode) captureCity(code, "globe");
    setLocationCode(code);
  }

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
              onClick={() => {
                captureCity(code, "button");
                setLocationCode(code);
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <FooterGlobe
          places={GLOBE_LOCATIONS}
          value={locationCode}
          onValueChange={turnedByGlobe}
        />
        <PinThread cityCode={locationCode} tag={availability(locationCode)} isPinDown={isPinDown} />
      </div>
      <div className="footer-links">
        <div className="footer-col">
          <FooterHeading>Inquiries</FooterHeading>
          <FooterLink
            href="mailto:trinjenbysaima@gmail.com"
            onClick={() => posthog.capture("email_inquiry_clicked", { placement: "footer" })}
          >
            trinjenbysaima@gmail.com
          </FooterLink>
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
