"use client";

import { useEffect, useId, useRef, useState } from "react";

/** From the pin's point to just above its ring; the pin is the same size at every width. */
const PIN_HEIGHT = 30;

/**
 * A stitched line from the chosen city's name down to its pin, and a tag beside
 * the pin. Sewn when the pin lands, gone while the globe is turning or dragged.
 * Sits beside the city buttons and the globe, inside their shared parent.
 */
export function PinThread({ cityCode, tag }: { cityCode: string; tag: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const maskId = useId();
  const [isPinDown, setIsPinDown] = useState(false);
  const [thread, setThread] = useState({ cityCode: "", tag: "", path: "", pinX: 0, pinY: 0 });

  // The globe loads late and announces landing only through this attribute.
  useEffect(() => {
    const stage = svg.current?.parentElement;
    if (!stage) return;
    const observer = new MutationObserver(() =>
      setIsPinDown(stage.querySelector(".glb[data-settled]") !== null),
    );
    observer.observe(stage, { subtree: true, childList: true, attributeFilter: ["data-settled"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const stage = svg.current?.parentElement;
    const globe = stage?.querySelector<HTMLElement>(".glb[data-settled]");
    const name = stage?.querySelector<HTMLElement>('.footer-city[aria-pressed="true"]');
    if (!isPinDown || !stage || !globe || !name) return;

    const measure = () => {
      const pinTop = parseFloat(globe.style.getPropertyValue("--glb-py")) - PIN_HEIGHT;
      if (Number.isNaN(pinTop)) return;
      const origin = stage.getBoundingClientRect();
      const nameBox = name.getBoundingClientRect();
      const globeBox = globe.getBoundingClientRect();
      const startX = nameBox.left + nameBox.width / 2 - origin.left;
      const startY = nameBox.bottom - origin.top;
      const endX = globeBox.left + globeBox.width / 2 - origin.left;
      const endY = globeBox.top + pinTop - origin.top;
      const bend = (endY - startY) * 0.6;
      setThread({
        cityCode,
        // Kept with the thread, so a tag fading out doesn't take on the next city's words.
        tag,
        path: `M${startX} ${startY}C${startX} ${startY + bend} ${endX} ${endY - bend} ${endX} ${endY}`,
        pinX: endX,
        pinY: endY,
      });
    };

    // Also runs once straight away. The name is watched too, as its font can arrive late.
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    observer.observe(name);
    return () => observer.disconnect();
  }, [cityCode, tag, isPinDown]);

  const isSewn = isPinDown && thread.cityCode === cityCode;

  return (
    <>
      <svg ref={svg} className="pin-thread" data-sewn={isSewn ? "" : undefined} aria-hidden="true">
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
          <path d={thread.path} pathLength={1} className="pin-thread-reveal" />
        </mask>
        <path d={thread.path} className="pin-thread-stitch" mask={`url(#${maskId})`} />
      </svg>
      <div
        className="pin-tag micro-caps"
        data-sewn={isSewn ? "" : undefined}
        style={{ left: thread.pinX, top: thread.pinY }}
        aria-hidden="true"
      >
        {thread.tag}
      </div>
    </>
  );
}
