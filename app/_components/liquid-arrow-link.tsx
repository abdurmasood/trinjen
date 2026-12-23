"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useRef } from "react";
import { attachLiquidArrow } from "./liquid-arrow";
import "./liquid-arrow.css";

type LiquidArrowLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
};

export function LiquidArrowLink({ href, className = "", children }: LiquidArrowLinkProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (linkRef.current) return attachLiquidArrow(linkRef.current);
  }, []);

  return (
    <Link ref={linkRef} href={href} className={`liquid-arrow ${className}`}>
      <span className="surface" data-surface aria-hidden="true" />
      <span className="label">
        <span>{children}</span>
      </span>
      <span className="arrow" data-arrow aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none" focusable="false">
          <path d="M3 13 13 3M3 3h10v10" />
        </svg>
      </span>
    </Link>
  );
}
