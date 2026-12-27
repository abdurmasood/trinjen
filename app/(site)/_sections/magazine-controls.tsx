"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
  type RefObject,
} from "react";
import { pageNumbers, type offeredControl } from "./magazine-control";

type TurnPage = (direction: "next" | "prev") => void;

type MagazineControlsProps = {
  offered: ReturnType<typeof offeredControl>;
  visiblePages: number[];
  pageCount: number;
  stageRef: RefObject<HTMLElement | null>;
  turnPage: TurnPage;
};

/** A badge to open the magazine by, which gives way to arrows and a page count. */
export function MagazineControls({
  offered,
  visiblePages,
  pageCount,
  stageRef,
  turnPage,
}: MagazineControlsProps) {
  const badgeRef = useRef<HTMLButtonElement>(null);
  const turnerRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Before the browser takes focus off a control for being hidden.
  useLayoutEffect(() => {
    const { activeElement } = document;
    if (offered === "turn" && activeElement === badgeRef.current) {
      nextRef.current?.focus({ preventScroll: true });
    }
    if (offered === "open" && turnerRef.current?.contains(activeElement)) {
      badgeRef.current?.focus({ preventScroll: true });
    }
  }, [offered]);

  return (
    <>
      <OpenBadge
        ref={badgeRef}
        isOffered={offered === "open"}
        stageRef={stageRef}
        onOpen={() => turnPage("next")}
      />
      <div
        ref={turnerRef}
        className="magazine-turner"
        data-away={offered !== "turn" || undefined}
      >
        <Arrow
          direction="prev"
          isDisabled={visiblePages.includes(0)}
          turnPage={turnPage}
        />
        <p>
          {pageNumbers(visiblePages)} of {pageCount}
        </p>
        <Arrow
          ref={nextRef}
          direction="next"
          isDisabled={visiblePages.includes(pageCount - 1)}
          turnPage={turnPage}
        />
      </div>
    </>
  );
}

type OpenBadgeProps = {
  ref: Ref<HTMLButtonElement>;
  isOffered: boolean;
  stageRef: RefObject<HTMLElement | null>;
  onOpen: () => void;
};

/**
 * Over the cover it lets the pointer through, so the page underneath still lifts,
 * drags and opens. Only the part beyond the cover's edge takes clicks.
 */
function OpenBadge({ ref, isOffered, stageRef, onOpen }: OpenBadgeProps) {
  const isCoverHeld = useIsHeld(stageRef);
  return (
    <button
      ref={ref}
      type="button"
      className="magazine-badge"
      data-away={!isOffered || isCoverHeld || undefined}
      aria-label="Open the catalogue"
      onClick={onOpen}
    >
      Open
      <span className="magazine-badge-edge" />
    </button>
  );
}

type ArrowProps = {
  ref?: Ref<HTMLButtonElement>;
  direction: "next" | "prev";
  isDisabled: boolean;
  turnPage: TurnPage;
};

function Arrow({ ref, direction, isDisabled, turnPage }: ArrowProps) {
  const isNext = direction === "next";
  return (
    <button
      ref={ref}
      type="button"
      className="magazine-arrow"
      aria-label={isNext ? "Next page" : "Previous page"}
      // Not `disabled`, which would drop keyboard focus at the back cover.
      aria-disabled={isDisabled}
      onClick={() => turnPage(direction)}
    >
      <svg viewBox="0 0 64 20" fill="none" stroke="currentColor" aria-hidden="true">
        <path
          d={
            isNext
              ? "M0 10h63M53.5 0.5 63 10l-9.5 9.5"
              : "M64 10H1M10.5 0.5 1 10l9.5 9.5"
          }
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </button>
  );
}

/** From press to release, wherever the pointer goes in between. */
function useIsHeld(ref: RefObject<HTMLElement | null>) {
  const [isHeld, setIsHeld] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    const hold = () => setIsHeld(true);
    const release = () => setIsHeld(false);
    ref.current!.addEventListener("pointerdown", hold, options);
    window.addEventListener("pointerup", release, options);
    window.addEventListener("pointercancel", release, options);
    return () => controller.abort();
  }, [ref]);

  return isHeld;
}
