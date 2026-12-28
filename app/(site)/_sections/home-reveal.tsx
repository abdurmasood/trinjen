"use client";

import { useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { drawConsultation } from "./consultation-drawing";

gsap.registerPlugin(useGSAP, SplitText);

const EASE = "power2.out";
// Same pace as the lines on the manifesto page: see manifesto-reveal.tsx.
const TEASER = { duration: 1.25, blur: 8, stagger: 0.135 };
const LINE = { duration: 0.57, blur: 8 };
const THREAD = { duration: 0.64, ease: "power2.inOut", delay: 0.23 };
const PHOTO = { duration: 1.4, blur: 12 };
const CAPTION = { duration: 1, blur: 8, stagger: 0.135, linkDelay: 0.27 };
const CARD_STAGGER = 0.15;
const ROOT_MARGIN = "0px 0px -12% 0px";
// As below, above the screen counts as seen.
const SPOTLIGHT_MARGIN = {
  heading: "9999px 0px -12% 0px",
  photo: "9999px 0px -15% 0px",
  caption: "9999px 0px -10% 0px",
};
// Waits for the whole button. Above the screen counts as seen, so jumping to the
// end of the page can't leave a blank. Just under 1 allows for fractional sizes.
const CONSULTATION = { threshold: 0.99, rootMargin: "9999px 0px -10% 0px" };

type HomeRevealProps = { children: ReactNode };

type SpotlightCard = {
  element: HTMLElement;
  photo: HTMLElement;
  image: HTMLImageElement;
  title: HTMLElement;
  detail: HTMLElement;
  link: HTMLElement;
};

/** Brings each section into focus as it is scrolled to, once per visit. */
export function HomeReveal({ children }: HomeRevealProps) {
  // Next keeps visited pages alive. This id changes on link visits but not on
  // back/forward, so only a fresh visit remounts the page and plays the reveal.
  const { bfcacheId } = useRouter();

  return <RevealOnce key={bfcacheId}>{children}</RevealOnce>;
}

function RevealOnce({ children }: HomeRevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const leaveTimerRef = useRef<number | undefined>(undefined);

  useGSAP(
    (context) => {
      window.clearTimeout(leaveTimerRef.current);
      const root = rootRef.current;
      if (!root || root.dataset.reveal === "done") return;

      let isActive = true;
      let stopObserving: (() => void) | undefined;

      // Line breaks are only final once the web fonts are in.
      document.fonts.ready.then(() => {
        if (!isActive) return;
        context.add(() => {
          stopObserving = startReveal(root, context);
        });
      });

      return () => {
        isActive = false;
        stopObserving?.();
        if (root.dataset.reveal !== "running") return;
        // Left mid-reveal: show everything on return. Strict Mode also cleans up
        // in dev, but sets up again at once, which cancels this and starts over.
        root.dataset.reveal = "pending";
        leaveTimerRef.current = window.setTimeout(() => {
          root.dataset.reveal = "done";
        });
      };
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="home-reveal" data-reveal="pending">
      {children}
    </div>
  );
}

function startReveal(root: HTMLElement, context: gsap.Context) {
  const paragraph = root.querySelector<HTMLElement>(".manifesto p");
  const link = root.querySelector<HTMLElement>(".manifesto .thread-link");
  const headings = gsap.utils.toArray<HTMLElement>(
    ".archive-title, .spotlight-arrows, .spotlight-thread, .catalogue-heading",
    root,
  );
  const cards = findCards(root);
  const consultation = gsap.utils.toArray<HTMLElement>(
    ".consultation-link",
    root,
  );

  // Already visible means reduced motion, or the CSS fallback beat a slow
  // script. Hiding text the visitor can already read would be worse than no reveal.
  if (!paragraph || !link || getComputedStyle(paragraph).opacity === "1") {
    root.dataset.reveal = "done";
    return;
  }

  const hidden = [
    paragraph,
    link,
    ...headings,
    ...cards.flatMap(cardParts),
    ...consultation,
  ];
  const unfinished = new Set(hidden);
  const finish = (element: HTMLElement) => {
    // Settle the cleared styles before hover transitions switch on, or the
    // change itself would animate.
    void getComputedStyle(element).filter;
    element.dataset.revealed = "";
    unfinished.delete(element);
    if (unfinished.size === 0) root.dataset.reveal = "done";
  };

  // Inline styles take over from the CSS that hid everything until now.
  gsap.set(hidden, { opacity: 0 });
  root.dataset.reveal = "running";

  const consultationObserver = whenSeen(
    context,
    consultation,
    CONSULTATION.threshold,
    CONSULTATION.rootMargin,
    (element) => drawConsultation(element, () => finish(element)),
  );
  // Tabbing may not scroll the button far enough to be seen, and focus must
  // never rest on something invisible.
  const showFocused = ({ currentTarget }: FocusEvent) => {
    const element = currentTarget as HTMLElement;
    consultationObserver.unobserve(element);
    gsap.set(element, { clearProps: "opacity" });
    finish(element);
  };
  consultation.forEach((element) =>
    element.addEventListener("focus", showFocused),
  );

  const teaserObserver = observeTeaser(context, paragraph, link, finish);
  const stopSpotlight = observeSpotlight(context, headings, cards, finish);

  return () => {
    teaserObserver.disconnect();
    stopSpotlight();
    consultationObserver.disconnect();
    consultation.forEach((element) =>
      element.removeEventListener("focus", showFocused),
    );
  };
}

function observeTeaser(
  context: gsap.Context,
  paragraph: HTMLElement,
  link: HTMLElement,
  onFinish: (element: HTMLElement) => void,
) {
  // Wall clock, because gsap's own clock stands still while nothing animates.
  let linkStartsAt = 0;

  // One observer for both, so the paragraph is always handled first.
  return whenSeen(context, [paragraph, link], 0, ROOT_MARGIN, (element) => {
    if (element === paragraph) {
      const lineCount = revealLines(paragraph, () => onFinish(paragraph));
      linkStartsAt = performance.now() + lineCount * TEASER.stagger * 1000;
      return;
    }
    const delay = Math.max(0, linkStartsAt - performance.now()) / 1000;
    revealLink(link, delay, () => onFinish(link));
  });
}

function findCards(root: HTMLElement): SpotlightCard[] {
  return gsap.utils
    .toArray<HTMLElement>(".archive-card", root)
    .flatMap((element) => {
      const photo = element.querySelector<HTMLElement>(".card-image-wrap");
      const image = element.querySelector<HTMLImageElement>(".card-image");
      const title = element.querySelector<HTMLElement>(".card-title");
      const detail = element.querySelector<HTMLElement>(".card-detail");
      const link = element.querySelector<HTMLElement>(".thread-link");
      return photo && image && title && detail && link
        ? [{ element, photo, image, title, detail, link }]
        : [];
    });
}

function cardParts({ photo, title, detail, link }: SpotlightCard) {
  return [photo, title, detail, link];
}

function observeSpotlight(
  context: gsap.Context,
  headings: HTMLElement[],
  cards: SpotlightCard[],
  onFinish: (element: HTMLElement) => void,
) {
  const headingObserver = whenSeen(
    context,
    headings,
    0,
    SPOTLIGHT_MARGIN.heading,
    (heading) => revealText(heading, TEASER, 0, () => onFinish(heading)),
  );

  const cardByPart = new Map(
    cards.flatMap((card) => [
      [card.element, card] as const,
      [card.title, card] as const,
    ]),
  );
  const photoObserver = whenSeen(
    context,
    cards.map(({ element }) => element),
    0,
    SPOTLIGHT_MARGIN.photo,
    (element, order) => {
      const { photo, image } = cardByPart.get(element)!;
      return whenDrawable(image, () => {
        // Focus may have shown the card while its photo was still loading.
        if (photo.dataset.revealed !== undefined) return;
        context.add(() =>
          revealPhoto(photo, order * CARD_STAGGER, () => onFinish(photo)),
        );
      });
    },
  );
  // The caption sits below a tall photo, so it waits for its own turn on screen.
  const captionObserver = whenSeen(
    context,
    cards.map(({ title }) => title),
    0,
    SPOTLIGHT_MARGIN.caption,
    (element, order) => {
      const { title, detail, link } = cardByPart.get(element)!;
      const delay = order * CARD_STAGGER;
      revealText(title, CAPTION, delay, () => onFinish(title));
      revealText(detail, CAPTION, delay + CAPTION.stagger, () => onFinish(detail));
      revealLink(link, delay + CAPTION.linkDelay, () => onFinish(link));
    },
  );

  // Focus must never rest on something invisible.
  const showCard = (card: SpotlightCard) => {
    const parts = cardParts(card);
    photoObserver.unobserve(card.element);
    captionObserver.unobserve(card.title);
    gsap.killTweensOf(parts);
    gsap.set(parts, { clearProps: "opacity,filter,backgroundPosition" });
    parts.forEach(onFinish);
  };
  const showFocused = ({ currentTarget }: FocusEvent) =>
    showCard(cardByPart.get(currentTarget as HTMLElement)!);
  cards.forEach((card) => {
    card.element.addEventListener("focus", showFocused);
    if (card.element.matches(":focus")) showCard(card);
  });

  return () => {
    [headingObserver, photoObserver, captionObserver].forEach((observer) =>
      observer.disconnect(),
    );
    cards.forEach(({ element }) =>
      element.removeEventListener("focus", showFocused),
    );
  };
}

/**
 * Waits until the image can be drawn, not just downloaded, or it would pop into a
 * box that is already fading in. A failed image counts, so its card can't stay hidden.
 */
function whenDrawable(image: HTMLImageElement, onDrawable: () => void) {
  let isActive = true;
  const decode = async () => {
    await image.decode().catch(() => undefined);
    if (isActive) onDrawable();
  };
  const stopListening = () => {
    image.removeEventListener("load", handleSettled);
    image.removeEventListener("error", handleSettled);
  };
  const handleSettled = () => {
    stopListening();
    decode();
  };

  if (image.complete) {
    decode();
  } else {
    image.addEventListener("load", handleSettled);
    image.addEventListener("error", handleSettled);
  }
  return () => {
    isActive = false;
    stopListening();
  };
}

/**
 * Runs once per element. `order` counts elements that appear together. If
 * `onSeen` returns a function, the context runs it when the page is left.
 */
function whenSeen(
  context: gsap.Context,
  elements: HTMLElement[],
  threshold: number,
  rootMargin: string,
  onSeen: (element: HTMLElement, order: number) => void | (() => void),
) {
  const observer = new IntersectionObserver(
    (entries) => {
      const seen = entries.filter((entry) => entry.isIntersecting);
      seen.forEach(({ target }, order) => {
        observer.unobserve(target);
        context.add(() => onSeen(target as HTMLElement, order));
      });
    },
    { rootMargin, threshold },
  );
  elements.forEach((element) => observer.observe(element));
  return observer;
}

function revealLines(paragraph: HTMLElement, onFinish: () => void) {
  const split = SplitText.create(paragraph, {
    type: "lines",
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
        .fromTo(lines, blurred(TEASER.blur), {
          ...focused(TEASER.duration),
          stagger: TEASER.stagger,
        }),
  });
  // The lines are hidden individually now, so the paragraph itself can show.
  gsap.set(paragraph, { clearProps: "opacity" });

  return split.lines.length;
}

function revealLink(link: HTMLElement, delay: number, onFinish: () => void) {
  gsap
    .timeline({
      delay,
      onComplete: () => {
        gsap.set(link, { clearProps: "opacity,filter,backgroundPosition" });
        onFinish();
      },
    })
    .fromTo(link, blurred(LINE.blur), focused(LINE.duration), 0)
    // From the gap in the thread to its left-hand stitch: see .thread-link.
    .fromTo(
      link,
      { backgroundPosition: "50% 100%" },
      { backgroundPosition: "0% 100%", duration: THREAD.duration, ease: THREAD.ease },
      THREAD.delay,
    );
}

function revealText(
  element: HTMLElement,
  { duration, blur }: { duration: number; blur: number },
  delay: number,
  onFinish: () => void,
) {
  gsap.fromTo(element, blurred(blur), {
    ...focused(duration),
    delay,
    clearProps: "opacity,filter",
    onComplete: onFinish,
  });
}

function revealPhoto(photo: HTMLElement, delay: number, onFinish: () => void) {
  gsap.fromTo(
    photo,
    {
      opacity: 0,
      filter: `grayscale(100%) contrast(1.1) blur(${PHOTO.blur}px)`,
    },
    {
      opacity: 1,
      filter: "grayscale(0%) contrast(1) blur(0px)",
      duration: PHOTO.duration,
      ease: EASE,
      delay,
      clearProps: "opacity,filter",
      onComplete: onFinish,
    },
  );
}

function blurred(radius: number): gsap.TweenVars {
  return { opacity: 0, filter: `blur(${radius}px)` };
}

function focused(duration: number): gsap.TweenVars {
  return { opacity: 1, filter: "blur(0px)", duration, ease: EASE };
}
