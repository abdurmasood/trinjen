// Longer than the headline and photos take to fade in, so those are over too.
const SETTLE_MS = 2000;

/**
 * Calls back once the page has loaded, the entrance is over and nobody has
 * scrolled for `wait` milliseconds: the time for work that would make any of them stutter.
 * Work that can't wait for a pause can ignore the scrolling.
 */
export function whenSettled(
  onSettled: () => void,
  wait = SETTLE_MS,
  { ignoresScroll = false } = {},
) {
  const entrance = document.querySelector<HTMLElement>("[data-entrance]");
  let timer: number | undefined;

  // Loading and the entrance both restart the wait when they end.
  const isBusy = () =>
    document.readyState !== "complete" ||
    entrance?.dataset.entrance === "waiting" ||
    entrance?.dataset.entrance === "running";
  const restart = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (isBusy()) return;
      stop();
      onSettled();
    }, wait);
  };

  const entranceObserver = new MutationObserver(restart);
  if (entrance) {
    entranceObserver.observe(entrance, { attributeFilter: ["data-entrance"] });
  }
  window.addEventListener("load", restart);
  if (!ignoresScroll) {
    window.addEventListener("scroll", restart, { passive: true });
  }
  restart();

  function stop() {
    window.clearTimeout(timer);
    entranceObserver.disconnect();
    window.removeEventListener("load", restart);
    window.removeEventListener("scroll", restart);
  }
  return stop;
}
