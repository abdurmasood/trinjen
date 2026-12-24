import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

gsap.registerPlugin(DrawSVGPlugin);

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const LINE_EASE = "power2.inOut";
const FRAME = { duration: 1.1, ease: LINE_EASE };
const DIVIDER = { duration: 0.5, ease: LINE_EASE, startsAt: 0.45 };
const LABEL = { duration: 0.8, ease: "power2.out", blur: 8, startsAt: 0.6 };
const ARROW = { duration: 0.55, ease: LINE_EASE, startsAt: 1.05 };
// The negative sides leave room for the stroke, which overhangs its box.
const ARROW_HIDDEN = "inset(-50% 100% -50% 0%)";
const ARROW_SHOWN = "inset(-50% -5% -50% 0%)";

type Box = {
  width: number;
  height: number;
  dividerX: number;
  lineWidth: number;
};

/** Draws the button like a pattern line. Returns a function that tidies up. */
export function drawConsultation(link: HTMLElement, onFinish: () => void) {
  const arrowCell = link.querySelector<HTMLElement>(".arrow");
  // Hidden until now. From here each part hides itself instead.
  gsap.set(link, { clearProps: "opacity" });

  if (!arrowCell || link.matches(":focus-visible")) {
    onFinish();
    return () => {};
  }

  const box = measure(link, arrowCell);
  const { svg, frame, divider } = createLines(box);
  link.append(svg);
  link.dataset.drawing = "";

  const label = link.querySelector(".consultation-label");
  const arrow = arrowCell.querySelector("svg");
  const timeline = gsap
    .timeline({
      onComplete: () => {
        gsap.set([label, arrow], { clearProps: "opacity,filter,clipPath" });
        cleanUp();
        onFinish();
      },
    })
    .fromTo(frame, { drawSVG: "0%" }, { drawSVG: "100%", ...FRAME }, 0)
    .fromTo(
      divider,
      { drawSVG: "0%" },
      { drawSVG: "100%", duration: DIVIDER.duration, ease: DIVIDER.ease },
      DIVIDER.startsAt,
    )
    .fromTo(
      label,
      { opacity: 0, filter: `blur(${LABEL.blur}px)` },
      {
        opacity: 1,
        filter: "blur(0px)",
        duration: LABEL.duration,
        ease: LABEL.ease,
      },
      LABEL.startsAt,
    )
    .fromTo(
      arrow,
      { clipPath: ARROW_HIDDEN },
      { clipPath: ARROW_SHOWN, duration: ARROW.duration, ease: ARROW.ease },
      ARROW.startsAt,
    );

  const finishNow = () => timeline.progress(1);
  // Observers also report once on starting, when nothing has changed yet.
  const { offsetWidth, offsetHeight } = link;
  const resizeObserver = new ResizeObserver(() => {
    if (link.offsetWidth !== offsetWidth || link.offsetHeight !== offsetHeight) {
      finishNow();
    }
  });

  function cleanUp() {
    resizeObserver.disconnect();
    link.removeEventListener("focus", finishNow);
    timeline.kill();
    svg.remove();
    delete link.dataset.drawing;
  }

  resizeObserver.observe(link);
  link.addEventListener("focus", finishNow);
  return cleanUp;
}

/**
 * Lines run along the middle of the borders they stand in for. The frame starts
 * at the very edge, so its first corner is filled.
 */
export function outlinePaths({ width, height, dividerX, lineWidth }: Box) {
  const inset = lineWidth / 2;
  const right = width - inset;
  const bottom = height - inset;
  return {
    frame: `M0 ${inset}H${right}V${bottom}H${inset}V${inset}`,
    divider: `M${dividerX + inset} ${inset}V${bottom}`,
  };
}

function measure(link: HTMLElement, arrowCell: HTMLElement): Box {
  // Browsers paint borders on whole device pixels. Measuring from those keeps
  // the lines still when the borders take over.
  const snap = (value: number) =>
    Math.round(value * devicePixelRatio) / devicePixelRatio;
  const { left, right, top, bottom } = link.getBoundingClientRect();
  return {
    width: snap(right) - snap(left),
    height: snap(bottom) - snap(top),
    dividerX: snap(arrowCell.getBoundingClientRect().left) - snap(left),
    // Not always 1px: display scaling rounds it to whole device pixels too.
    lineWidth: parseFloat(getComputedStyle(link).borderTopWidth),
  };
}

function createLines(box: Box) {
  const paths = outlinePaths(box);
  const svg = document.createElementNS(SVG_NAMESPACE, "svg");
  svg.setAttribute("class", "consultation-lines");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", `${box.width}`);
  svg.setAttribute("height", `${box.height}`);
  svg.style.strokeWidth = `${box.lineWidth}px`;
  // Out from the padding edge, to sit over the borders.
  svg.style.top = svg.style.left = `${-box.lineWidth}px`;

  const [frame, divider] = [paths.frame, paths.divider].map((d) => {
    const path = document.createElementNS(SVG_NAMESPACE, "path");
    path.setAttribute("d", d);
    svg.append(path);
    return path;
  });
  return { svg, frame, divider };
}
