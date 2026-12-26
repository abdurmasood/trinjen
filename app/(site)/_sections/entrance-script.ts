const FAILSAFE_MS = 4000;

/**
 * Switches the entrance on before the first paint, for a full page load that
 * lands at the top. It acts on the element just before its script tag.
 *
 * A reload always starts over from the top. Browsers restore its scroll position
 * only after this has run, and setting history.scrollRestoration here is too late
 * to stop Chrome, so the page is held at the top until the entrance is over.
 * Any error leaves the entrance off.
 */
export const ENTRANCE_SCRIPT = `(() => {
  try {
    const entrance = document.currentScript.previousElementSibling;
    const navigation = performance.getEntriesByType("navigation")[0].type;
    const isReload = navigation === "reload";
    const isSectionLink = location.hash !== "" && location.hash !== "#top";
    if (!isReload && (navigation !== "navigate" || isSectionLink)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (isReload) {
      if (isSectionLink) history.replaceState(history.state, "", location.pathname + location.search);
      const holdAtTop = () => {
        if (entrance.dataset.entrance === "done") removeEventListener("scroll", holdAtTop);
        else scrollTo(0, 0);
      };
      addEventListener("scroll", holdAtTop);
    }

    entrance.dataset.entrance = "waiting";
    setTimeout(() => {
      if (entrance.dataset.entrance === "waiting") entrance.dataset.entrance = "done";
    }, ${FAILSAFE_MS});
  } catch {}
})()`;
