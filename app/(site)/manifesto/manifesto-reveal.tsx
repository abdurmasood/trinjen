"use client";

import { useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, SplitText);

const EASE = "power2.out";
const TITLE = { duration: 1.45, blur: 16 };
const LINE = { duration: 1.25, blur: 10, stagger: 0.135 };
const FIRST_LINE_DELAY = 0.55;

type ManifestoRevealProps = { children: ReactNode };

/** Brings the manifesto into focus, line by line, each time it is opened from a link. */
export function ManifestoReveal({ children }: ManifestoRevealProps) {
  // Next keeps visited pages alive. This id changes on link visits but not on
  // back/forward, so only a fresh visit remounts the page and plays the reveal.
  const { bfcacheId } = useRouter();

  return <RevealOnce key={bfcacheId}>{children}</RevealOnce>;
}

function RevealOnce({ children }: ManifestoRevealProps) {
  const pageRef = useRef<HTMLElement>(null);
  const leaveTimerRef = useRef<number | undefined>(undefined);

  useGSAP(
    (context) => {
      window.clearTimeout(leaveTimerRef.current);
      const page = pageRef.current;
      if (!page || page.dataset.reveal === "done") return;

      let isActive = true;
      let stopObserving: (() => void) | undefined;

      // Line breaks are only final once the web fonts are in.
      document.fonts.ready.then(() => {
        if (!isActive) return;
        context.add(() => {
          stopObserving = startReveal(page, context);
        });
      });

      return () => {
        isActive = false;
        stopObserving?.();
        if (page.dataset.reveal !== "running") return;
        // Left mid-reveal: show everything on return. Strict Mode also cleans up
        // in dev, but sets up again at once, which cancels this and starts over.
        page.dataset.reveal = "pending";
        leaveTimerRef.current = window.setTimeout(() => {
          page.dataset.reveal = "done";
        });
      };
    },
    { scope: pageRef },
  );

  return (
    <main ref={pageRef} className="manifesto-page" data-reveal="pending">
      {children}
    </main>
  );
}

function startReveal(page: HTMLElement, context: gsap.Context) {
  const title = page.querySelector<HTMLElement>(".manifesto-title");
  const blocks = gsap.utils.toArray<HTMLElement>(".manifesto-content > *", page);

  // Already visible means reduced motion, or the CSS fallback beat a slow
  // script. Hiding text the visitor can already read would be worse than no reveal.
  if (!title || getComputedStyle(title).opacity === "1") {
    page.dataset.reveal = "done";
    return;
  }

  let remaining = blocks.length + 1;
  const finish = () => {
    remaining -= 1;
    if (remaining === 0) page.dataset.reveal = "done";
  };

  gsap.set(blocks, { opacity: 0 });
  gsap.fromTo(title, blurred(TITLE.blur), {
    ...focused(TITLE.duration),
    clearProps: "opacity,filter",
    onComplete: finish,
  });
  page.dataset.reveal = "running";

  // Blocks take turns, so lines never reveal out of order. Only blocks on screen
  // get a turn: one scrolled past must not hold up the text being read.
  const unrevealed = [...blocks];
  const onScreen = new Set<Element>();
  let current: HTMLElement | undefined;
  let turn: gsap.core.Tween | undefined = gsap.delayedCall(FIRST_LINE_DELAY, revealNext);

  function revealNext() {
    turn = undefined;
    current = unrevealed.find((block) => onScreen.has(block));
    if (!current) return;
    unrevealed.splice(unrevealed.indexOf(current), 1);
    const lineCount = revealLines(current, finish);
    turn = gsap.delayedCall(lineCount * LINE.stagger, revealNext);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (isIntersecting) onScreen.add(target);
        else onScreen.delete(target);
      }
      if (current && !onScreen.has(current)) {
        turn?.kill();
        turn = undefined;
      }
      if (!turn) context.add(revealNext);
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  blocks.forEach((block) => observer.observe(block));

  return () => observer.disconnect();
}

function revealLines(block: HTMLElement, onFinish: () => void) {
  const split = SplitText.create(block, {
    type: "lines",
    linesClass: "manifesto-line",
    autoSplit: true,
    aria: "none",
    onSplit: ({ lines }) =>
      gsap
        .timeline({
          // A re-split can complete this timeline while SplitText is still
          // working, so let it finish before restoring the original markup.
          onComplete: () =>
            queueMicrotask(() => {
              split.revert();
              onFinish();
            }),
        })
        .fromTo(lines, blurred(LINE.blur), {
          ...focused(LINE.duration),
          stagger: LINE.stagger,
        })
        .fromTo(
          block,
          { "--rule-opacity": 0 },
          { "--rule-opacity": 1, duration: LINE.duration, ease: EASE },
          0,
        ),
  });
  // The lines are hidden individually now, so the block itself can show.
  gsap.set(block, { clearProps: "opacity" });

  return split.lines.length;
}

function blurred(radius: number): gsap.TweenVars {
  return { opacity: 0, filter: `blur(${radius}px)` };
}

function focused(duration: number): gsap.TweenVars {
  return { opacity: 1, filter: "blur(0px)", duration, ease: EASE };
}
