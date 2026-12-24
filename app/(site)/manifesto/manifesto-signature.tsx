"use client";

import { useEffect, useRef } from "react";
import { mount } from "@/lib/fabricui/mount";
import { SignatureEngine } from "@/lib/fabricui/signature-engine";
import { SIGNATURE_SIZE, fitSignature } from "./signature-strokes";

// As long as a line of the manifesto takes to come into focus.
const WRITING_SECONDS = 1.25;
// The engine divides by the duration, so "at once" can't be zero.
const AT_ONCE_SECONDS = 0.001;

type ManifestoSignatureProps = {
  /** Set when the text before it has had its turn to reveal. Until then there is no ink. */
  isReady: boolean;
};

/** Saima's signature, written out the first time it is scrolled into view. */
export function ManifestoSignature({ isReady }: ManifestoSignatureProps) {
  const signatureRef = useRef<HTMLDivElement>(null);
  const padRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const signature = signatureRef.current;
    const pad = padRef.current;
    if (!isReady || !signature || !pad) return;

    const { instance: engine, dispose } = mount(() => new SignatureEngine(signature));
    let drawnWidth = 0;

    const draw = async (duration: number) => {
      drawnWidth = pad.clientWidth;
      await engine.write(fitSignature(drawnWidth), { duration });
      // Resized while the ink was going down.
      if (!engine.dead && pad.clientWidth !== drawnWidth) await draw(AT_ONCE_SECONDS);
    };

    const viewObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        viewObserver.disconnect();
        // Already signed on an earlier visit that back/forward has returned to.
        const isSigned = signature.dataset.signed !== undefined;
        signature.dataset.signed = "";
        void draw(isSigned ? AT_ONCE_SECONDS : WRITING_SECONDS);
      },
      // The same trigger as the manifesto's text.
      { rootMargin: "0px 0px -10% 0px" },
    );
    viewObserver.observe(pad);

    const sizeObserver = new ResizeObserver(() => {
      if (drawnWidth && !engine.busy && pad.clientWidth !== drawnWidth) void draw(AT_ONCE_SECONDS);
    });
    sizeObserver.observe(pad);

    return () => {
      viewObserver.disconnect();
      sizeObserver.disconnect();
      dispose();
    };
  }, [isReady]);

  return (
    <div ref={signatureRef} className="manifesto-signature">
      <div
        ref={padRef}
        className="sig__pad"
        style={{ aspectRatio: `${SIGNATURE_SIZE.width} / ${SIGNATURE_SIZE.height}` }}
        aria-hidden="true"
      />
      <p className="manifesto-signature-name micro-caps">Saima Moeen</p>
    </div>
  );
}
