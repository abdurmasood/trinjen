const SCROLL_END_MS = 150;

/**
 * Tells the magazine the mouse has left while the page scrolls, and is back once
 * it stops. Otherwise the page under a resting cursor bends to follow it, which
 * redraws the whole magazine on every frame of the scroll.
 */
export function restWhileScrolling(root: HTMLElement) {
  const controller = new AbortController();
  const { signal } = controller;
  let isScrolling = false;
  let timer: number | undefined;
  let mouse: { x: number; y: number } | undefined;

  const send = (type: string) => {
    if (!mouse) return;
    const target = document.elementFromPoint(mouse.x, mouse.y);
    if (type === "pointermove" && !(target && root.contains(target))) return;
    const init = { pointerType: "mouse", clientX: mouse.x, clientY: mouse.y, bubbles: type === "pointermove" };
    const targets = type === "pointermove" ? [target!] : root.querySelectorAll(".magazine-reader *");
    targets.forEach((element) => element.dispatchEvent(new PointerEvent(type, init)));
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse" || !event.isTrusted) return;
      mouse = { x: event.clientX, y: event.clientY };
      // A held button is a page being dragged, which goes on as usual.
      if (isScrolling && !event.buttons && root.contains(event.target as Node)) {
        event.stopPropagation();
      }
    },
    { capture: true, signal },
  );
  document.documentElement.addEventListener(
    "pointerleave",
    () => {
      mouse = undefined;
    },
    { signal },
  );
  window.addEventListener(
    "scroll",
    () => {
      if (!isScrolling) {
        isScrolling = true;
        send("pointerleave");
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        isScrolling = false;
        send("pointermove");
      }, SCROLL_END_MS);
    },
    { passive: true, signal },
  );
  return () => {
    window.clearTimeout(timer);
    controller.abort();
  };
}
