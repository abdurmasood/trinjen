/**
 * Holds the hero at its smallest height so far for the current screen width.
 *
 * 100svh should already do this, but in-app browsers such as Instagram's resize
 * the page when their bars hide, which made the photo zoom and the button jump.
 * Only for touch screens: desktop windows should still resize the hero.
 */
export function keepHeroHeight(hero: HTMLElement): () => void {
  if (!matchMedia("(pointer: coarse)").matches) return () => {};

  let width = window.innerWidth;
  let height = Infinity;

  const update = () => {
    if (window.innerWidth !== width) {
      width = window.innerWidth;
      height = Infinity;
    }
    hero.style.height = ""; // back to the CSS height, to measure it
    height = Math.min(height, parseFloat(getComputedStyle(hero).height));
    hero.style.height = `${height}px`;
  };

  update();
  window.addEventListener("resize", update);
  return () => {
    window.removeEventListener("resize", update);
    hero.style.height = "";
  };
}
