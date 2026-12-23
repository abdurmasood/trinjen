// Adapted from Details Vault button-06 (https://www.details.so/vault/button-06).
// The outline maths is theirs, except that it rests as a plain pill; types, GSAP timing,
// cleanup and reduced motion are ours.

import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(CustomEase);

type Geometry = {
  radius: number;
  left: number;
  right: number;
  travel: number;
  pillPath: string;
};

const MOTION = { duration: 0.88, curve: "0.14,0.9,0.16,1" } as const;

const format = (number: number) => Number(number.toFixed(3));
const smoothstep = (share: number) => share ** 2 * (3 - 2 * share);

export function buildPath({ radius, left, right, travel, pillPath }: Geometry, value: number) {
  const offset = travel * value;
  const distance = right + offset - left;
  const remainingConnection = Math.min(1, (1 - value) / 0.1);
  // At rest, just enough blending to fill the dip between the two circles,
  // easing to the supplied amount by halfway.
  const restSmoothness = 6 * (Math.hypot((right - left) / 2, radius) - radius);
  const restShare = smoothstep(Math.max(0, 1 - value / 0.5));
  const suppliedSmoothness = radius * 1.05 * smoothstep(remainingConnection);
  const smoothness =
    suppliedSmoothness + (restSmoothness - suppliedSmoothness) * restShare;

  const circleX = right + offset;
  const circlePath = `M ${circleX} 0 A ${radius} ${radius} 0 0 1 ${circleX} ${radius * 2} A ${radius} ${radius} 0 0 1 ${circleX} 0 Z`;
  let path = `${pillPath} ${circlePath} `;
  if (smoothness === 0) return path;

  // The pill's right end and the circle share a radius and center line.
  // Their field is monotonic vertically, so a short binary search finds
  // the upper outline; reflection gives the lower one. Split the path
  // when the neck breaks so both detached shapes remain visible.
  const field = (x: number, y: number) => {
    const a = Math.hypot(x, y) - radius;
    const b = Math.hypot(x - distance, y) - radius;
    const blend = Math.max(smoothness - Math.abs(a - b), 0) / smoothness;
    return Math.min(a, b) - (blend ** 3 * smoothness) / 6;
  };

  const findTip = (insideX: number, outsideX: number) => {
    for (let step = 0; step < 16; step += 1) {
      const middleX = (insideX + outsideX) / 2;
      if (field(middleX, 0) < 0) insideX = middleX;
      else outsideX = middleX;
    }
    return (insideX + outsideX) / 2;
  };

  let upper = "";
  let lower = "";
  const samples = Math.ceil(distance) * 2;
  for (let i = 0; i <= samples; i += 1) {
    const x = (distance * i) / samples;
    const previousX = (distance * (i - 1)) / samples;
    const px = format(left + x);
    if (field(x, 0) >= 0) {
      if (upper) {
        const tipX = format(left + findTip(previousX, x));
        path += `${upper} L ${tipX} ${radius} ${lower} Z `;
      }
      upper = "";
      lower = "";
      continue;
    }
    let low = 0;
    // Never taller than the pill, however strong the blending.
    let high = radius;
    for (let step = 0; step < 11; step += 1) {
      const y = (low + high) / 2;
      if (field(x, y) < 0) low = y;
      else high = y;
    }
    const height = (low + high) / 2;
    if (!upper) {
      const tipX = i === 0 ? px : format(left + findTip(x, previousX));
      upper = `M ${tipX} ${radius}`;
    }
    upper += ` L ${px} ${format(radius - height)}`;
    lower = `L ${px} ${format(radius + height)} ${lower}`;
  }
  if (upper) path += `${upper} ${lower} Z`;
  return path;
}

/** Starts the hover, focus and touch animation. Returns a function that stops it. */
export function attachLiquidArrow(button: HTMLElement) {
  const surface = button.querySelector<HTMLElement>("[data-surface]");
  const arrow = button.querySelector<HTMLElement>("[data-arrow]");
  if (!surface || !arrow) return;

  const controller = new AbortController();
  const options = { signal: controller.signal };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ease = CustomEase.create("liquid-arrow", MOTION.curve);
  // 0 is joined, 1 is fully apart.
  const state = { value: 0 };
  let geometry: Geometry | undefined;
  let target = 0;
  let tween: gsap.core.Tween | undefined;
  let hovered = false;
  let focused = false;
  let pressed = false;

  const render = () => {
    if (!geometry) return;
    const { value } = state;
    arrow.style.transform = `translateX(${geometry.travel * value}px)`;
    surface.style.clipPath = `path(nonzero, "${buildPath(geometry, value)}")`;
  };

  const measure = () => {
    // Not getBoundingClientRect: the entrance scales the hero, which would skew it.
    const styles = getComputedStyle(button);
    const width = parseFloat(styles.width);
    const height = parseFloat(styles.height);
    if (!width || !height) return;
    const overlap = parseFloat(styles.getPropertyValue("--overlap")) || 0;
    const travel = parseFloat(styles.getPropertyValue("--travel")) || 0;
    const radius = height / 2;
    const left = width - height + overlap - radius;
    const pillPath = `M ${radius} 0 H ${left} A ${radius} ${radius} 0 0 1 ${left} ${height} H ${radius} A ${radius} ${radius} 0 0 1 ${radius} 0 Z`;
    geometry = { radius, left, right: width - radius, travel, pillPath };
    render();
  };

  const update = () => {
    const next = hovered || focused || pressed ? 1 : 0;
    if (next === target) return;
    target = next;
    tween?.kill();
    if (reducedMotion.matches) {
      state.value = target;
      render();
      return;
    }
    tween = gsap.to(state, {
      value: target,
      // Turning back partway takes only its share of the time.
      duration: MOTION.duration * Math.abs(target - state.value),
      ease,
      onUpdate: render,
    });
  };

  const release = () => {
    pressed = false;
    update();
  };

  button.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch") return;
    hovered = true;
    update();
  }, options);
  button.addEventListener("pointerleave", () => {
    hovered = false;
    release();
  }, options);
  button.addEventListener("focus", () => {
    focused = button.matches(":focus-visible");
    update();
  }, options);
  button.addEventListener("blur", () => {
    focused = false;
    update();
  }, options);
  button.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch") return;
    pressed = true;
    update();
  }, options);
  window.addEventListener("pointerup", release, options);
  window.addEventListener("pointercancel", release, options);

  const observer = new ResizeObserver(measure);
  observer.observe(button);
  measure();

  return () => {
    controller.abort();
    observer.disconnect();
    tween?.kill();
  };
}
