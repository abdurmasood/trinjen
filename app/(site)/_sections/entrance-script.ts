/** Where the page was scrolled to when it was last left, for telling reloads apart. */
export const ENTRANCE_SCROLL_KEY = "home-scroll-y";

const FAILSAFE_MS = 4000;

/**
 * Switches the entrance on before the first paint, but only for a full page load
 * that lands at the top. It acts on the element just before its script tag.
 *
 * The stored position is needed because browsers restore the scroll position of
 * a reloaded page only after this has run. Any error leaves the entrance off.
 */
export const ENTRANCE_SCRIPT = `(() => {
  try {
    const entrance = document.currentScript.previousElementSibling;
    const navigation = performance.getEntriesByType("navigation")[0].type;
    const landsAtTop =
      navigation === "navigate" ||
      (navigation === "reload" && sessionStorage.getItem("${ENTRANCE_SCROLL_KEY}") === "0");
    const isSectionLink = location.hash !== "" && location.hash !== "#top";
    if (!landsAtTop || isSectionLink) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    entrance.dataset.entrance = "waiting";
    setTimeout(() => {
      if (entrance.dataset.entrance === "waiting") entrance.dataset.entrance = "done";
    }, ${FAILSAFE_MS});
  } catch {}
})()`;
