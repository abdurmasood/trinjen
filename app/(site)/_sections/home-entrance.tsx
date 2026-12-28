"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { planHeavyWork } from "@/app/_components/heavy-work";
import { InlineScript } from "@/app/_components/inline-script";
import { ENTRANCE_SCRIPT } from "./entrance-script";

gsap.registerPlugin(useGSAP, CustomEase);

const WORDMARK = [..."TRINJEN"];
const MIDDLE_LETTER = (WORDMARK.length - 1) / 2;
const LOADING_WAIT_MS = 1000;
const PHONE_WIDTH = 600;

// globals.css plays the same rise when the inline script starts it early.
const RISE = { at: 0.3, duration: 1.2, stagger: 0.04, gap: 14 };
const BYLINE = { at: 0.8, fadeIn: 0.6, fadeOut: 0.25 };
const OPENING = { at: 1.8, hole: 1.5, spread: 1.2, hero: 1.8, heroScale: 0.75 };
// Built once the wordmark has settled, so the freeze can't be seen. The opening
// waits for it, but only this long.
const HEAVY_WORK = { download: 0.1, build: 1.4, longestWaitMs: 700 };
const DIM = { at: 2.2, duration: 1, opacity: 0.7 };

type HomeEntranceProps = { children: ReactNode };

/**
 * Shows the wordmark, then opens onto the hero passed as its only child.
 * The inline script decides whether it plays; see entrance-script.ts.
 */
export function HomeEntrance({ children }: HomeEntranceProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const entranceRef = useRef<HTMLDivElement>(null);
  const leaveTimerRef = useRef<number | undefined>(undefined);

  useGSAP((context) => {
    window.clearTimeout(leaveTimerRef.current);
    const stage = stageRef.current;
    const entrance = entranceRef.current;
    if (!stage || !entrance || entrance.dataset.entrance !== "waiting") return;

    let isActive = true;
    let timeline: gsap.core.Timeline | undefined;

    // Tab would move the focus around behind the overlay, so end it instead.
    const endOnTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      if (timeline) timeline.progress(1);
      else entrance.dataset.entrance = "done";
    };
    window.addEventListener("keydown", endOnTab);

    const longestWait = new Promise((resolve) => setTimeout(resolve, LOADING_WAIT_MS));
    const isReady = Promise.all([document.fonts.ready, mainPhotoLoaded(stage)]);
    Promise.race([isReady, longestWait]).then(() => {
      // The failsafe may have cleared the overlay while a slow page loaded.
      if (!isActive || entrance.dataset.entrance !== "waiting") return;
      context.add(() => {
        timeline = playEntrance(stage, entrance);
      });
    });

    return () => {
      isActive = false;
      window.removeEventListener("keydown", endOnTab);
      if (entrance.dataset.entrance === "done") return;
      // Left mid-entrance: show the hero on return. Strict Mode also cleans up
      // in dev, but sets up again at once, which cancels this and starts over.
      entrance.dataset.entrance = "waiting";
      leaveTimerRef.current = window.setTimeout(() => {
        entrance.dataset.entrance = "done";
      });
    };
  });

  return (
    <>
      <div ref={stageRef} className="hero-stage">
        {children}
        <div className="hero-dim" />
      </div>
      <div
        ref={entranceRef}
        className="entrance"
        data-entrance="idle"
        data-lenis-prevent
        aria-hidden="true"
        suppressHydrationWarning
      >
        <div className="entrance-cover">
          <div className="entrance-word">
            {WORDMARK.map((letter, index) => (
              <span
                key={index}
                className="entrance-mask"
                style={{ "--letter": index, "--from-middle": index - MIDDLE_LETTER } as CSSProperties}
              >
                <span className="entrance-letter">{letter}</span>
              </span>
            ))}
          </div>
          <div className="entrance-byline">By Saima</div>
        </div>
      </div>
      {/* Must stay directly after the entrance, which it finds by position. */}
      <InlineScript html={ENTRANCE_SCRIPT} />
    </>
  );
}

/** The middle photo, which the hole opens onto. A failed load counts as settled. */
function mainPhotoLoaded(stage: HTMLElement) {
  const photo = stage.querySelector<HTMLImageElement>('img[fetchpriority="high"]');
  return photo?.decode().catch(() => undefined);
}

function playEntrance(stage: HTMLElement, entrance: HTMLElement) {
  const select = gsap.utils.selector(entrance);
  const hero = stage.firstElementChild;
  const cover = select(".entrance-cover")[0];
  const masks = select(".entrance-mask");
  const byline = select(".entrance-byline");
  const wipe = CustomEase.create("wipe", "0.65,0,0.15,1");
  const spread = window.innerWidth * (window.innerWidth <= PHONE_WIDTH ? 0.07 : 0.09);
  const opening = { progress: 0 };
  const heavyWork = planHeavyWork();
  // Set when the inline script has started the rise in CSS; see entrance-script.ts.
  const riseStartedAt = Number(entrance.dataset.rise);
  const isRising = riseStartedAt > 0;

  // Skipping to the end with Tab passes through both of these on the way.
  const isSkipped = () => timeline.progress() === 1;
  const buildHeavyWork = () => {
    if (!isSkipped()) heavyWork.build();
  };
  const holdForHeavyWork = async () => {
    if (isSkipped()) return;
    timeline.pause();
    await heavyWork.finish(HEAVY_WORK.longestWaitMs);
    if (entrance.dataset.entrance === "running") timeline.play();
  };

  const timeline = gsap
    .timeline({
      onComplete: () => {
        entrance.dataset.entrance = "done";
      },
    });
  if (!isRising) {
    timeline
      .from(
        select(".entrance-letter"),
        { yPercent: 115, duration: RISE.duration, ease: "expo.out", stagger: RISE.stagger },
        RISE.at,
      )
      .from(
        masks,
        { x: fromMiddle(RISE.gap), duration: RISE.duration, ease: "expo.out" },
        RISE.at,
      )
      .from(byline, { opacity: 0, duration: BYLINE.fadeIn }, BYLINE.at);
  }
  timeline
    .call(heavyWork.download, undefined, HEAVY_WORK.download)
    .call(buildHeavyWork, undefined, HEAVY_WORK.build)
    .call(holdForHeavyWork, undefined, OPENING.at - 0.01)
    .to(masks, { x: fromMiddle(spread), duration: OPENING.spread, ease: wipe }, OPENING.at)
    .to(byline, { opacity: 0, duration: BYLINE.fadeOut }, OPENING.at)
    .to(
      opening,
      {
        progress: 1,
        duration: OPENING.hole,
        ease: wipe,
        onUpdate: () => {
          cover.style.clipPath = holeAt(opening.progress);
        },
      },
      OPENING.at,
    )
    .fromTo(
      hero,
      { scale: OPENING.heroScale },
      { scale: 1, duration: OPENING.hero, ease: wipe, clearProps: "transform" },
      OPENING.at,
    )
    .fromTo(
      stage.querySelector(".hero-dim"),
      { opacity: DIM.opacity },
      { opacity: 0, duration: DIM.duration },
      DIM.at,
    );

  if (isRising) {
    // Catches up with the rise, but no further than the build, so the heavy work
    // still gets done while the wordmark stands still.
    const elapsed = (performance.now() - riseStartedAt) / 1000;
    const start = Math.min(elapsed, HEAVY_WORK.build - 0.01);
    if (start > HEAVY_WORK.download) heavyWork.download();
    timeline.time(start, true);
  }

  // Everything is in its starting position now, so the wordmark can show.
  entrance.dataset.entrance = "running";

  return timeline;
}

function fromMiddle(distance: number) {
  return (index: number) => (index - MIDDLE_LETTER) * distance;
}

/** Everything except a centred rectangle that covers the screen at progress 1. */
function holeAt(progress: number) {
  const near = `${50 - 50.5 * progress}%`;
  const far = `${50 + 50.5 * progress}%`;
  const screen = "0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%";
  const hole = `${near} ${near}, ${far} ${near}, ${far} ${far}, ${near} ${far}, ${near} ${near}`;
  return `polygon(evenodd, ${screen}, ${hole})`;
}
