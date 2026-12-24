"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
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

const LISTED_LOCATIONS = [LAHORE, LONDON, KARACHI, ISLAMABAD];
/** West to east, so the globe turns the way the names run. */
const GLOBE_LOCATIONS = [LONDON, KARACHI, ISLAMABAD, LAHORE];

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

  return (
    <footer className="site-footer" id="contact">
      <div className="footer-stage">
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
