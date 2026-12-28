import { describe, expect, test } from "bun:test";
import { ENTRANCE_SCRIPT } from "./entrance-script";

/** Runs the inline script against a stand-in page. */
function loadPage({ hash = "", navigation = "navigate", reducedMotion = false } = {}) {
  const overlay = { dataset: { entrance: "idle" }, querySelector: (selector) => selector };
  const fonts = { loaded: [] };
  const fontsIn = new Promise((resolve) => (fonts.arrive = resolve));
  const timers = [];
  const scrollListeners = new Set();
  const view = { scroll: 0, url: `/?from=test${hash}` };
  const history = {
    state: { router: "state" },
    replaceState(state, _title, url) {
      this.state = state;
      view.url = url;
    },
  };
  const page = {
    document: {
      currentScript: { previousElementSibling: overlay },
      fonts: {
        load: (font) => {
          fonts.loaded.push(font);
          return fontsIn;
        },
      },
    },
    getComputedStyle: (selector) => ({ fontWeight: "300", fontFamily: selector }),
    location: { hash, pathname: "/", search: "?from=test" },
    history,
    performance: { getEntriesByType: () => [{ type: navigation }], now: () => 1234 },
    scrollTo: (_left, top) => {
      view.scroll = top;
    },
    addEventListener: (type, listener) => {
      if (type === "scroll") scrollListeners.add(listener);
    },
    removeEventListener: (_type, listener) => scrollListeners.delete(listener),
    matchMedia: () => ({ matches: reducedMotion }),
    setTimeout: (callback, delay) => timers.push({ callback, delay }),
  };
  new Function(...Object.keys(page), ENTRANCE_SCRIPT)(...Object.values(page));
  const scrollPageTo = (top) => {
    view.scroll = top;
    scrollListeners.forEach((listener) => listener());
  };
  return { overlay, timers, view, history, scrollPageTo, fonts };
}

const stateAfter = (options) => loadPage(options).overlay.dataset.entrance;

describe("entrance script", () => {
  test("plays on a fresh visit", () => {
    expect(stateAfter()).toBe("waiting");
  });

  test("plays when the hash is #top", () => {
    expect(stateAfter({ hash: "#top" })).toBe("waiting");
  });

  test("skips when the hash points at a section", () => {
    expect(stateAfter({ hash: "#consultation" })).toBe("idle");
  });

  test("skips when reduced motion is on", () => {
    expect(stateAfter({ reducedMotion: true })).toBe("idle");
  });

  test("plays from the top on a reload, undoing the browser's scroll restore", () => {
    const { overlay, view, scrollPageTo } = loadPage({ navigation: "reload" });
    expect(overlay.dataset.entrance).toBe("waiting");
    scrollPageTo(900);
    expect(view.scroll).toBe(0);
  });

  test("drops a section hash on a reload so the browser can't jump to it", () => {
    const { overlay, view, history } = loadPage({ navigation: "reload", hash: "#pieces" });
    expect(overlay.dataset.entrance).toBe("waiting");
    expect(view.url).toBe("/?from=test");
    expect(history.state).toEqual({ router: "state" });
  });

  test("lets the page scroll once the entrance of a reload is over", () => {
    const { overlay, view, scrollPageTo } = loadPage({ navigation: "reload" });
    overlay.dataset.entrance = "done";
    scrollPageTo(900);
    expect(view.scroll).toBe(900);
  });

  test("leaves the scroll alone on a reload when reduced motion is on", () => {
    const { overlay, view, scrollPageTo } = loadPage({ navigation: "reload", reducedMotion: true });
    scrollPageTo(900);
    expect(overlay.dataset.entrance).toBe("idle");
    expect(view.scroll).toBe(900);
  });

  test("skips on back and forward", () => {
    expect(stateAfter({ navigation: "back_forward" })).toBe("idle");
  });

  test("clears an overlay whose animation never started after 4s", () => {
    const { overlay, timers } = loadPage();
    expect(timers.map(({ delay }) => delay)).toEqual([4000]);
    timers[0].callback();
    expect(overlay.dataset.entrance).toBe("done");
  });

  test("leaves a running entrance alone after 4s", () => {
    const { overlay, timers } = loadPage();
    overlay.dataset.entrance = "running";
    timers[0].callback();
    expect(overlay.dataset.entrance).toBe("running");
  });

  test("starts the rise once the wordmark's fonts are in", async () => {
    const { overlay, fonts } = loadPage();
    expect(fonts.loaded).toEqual(["300 1em .entrance-word", "300 1em .entrance-byline"]);
    expect(overlay.dataset.rise).toBeUndefined();
    fonts.arrive();
    await Promise.resolve();
    await Promise.resolve();
    expect(overlay.dataset.rise).toBe("1234");
  });

  test("leaves the rise to the page's code if that started first", async () => {
    const { overlay, fonts } = loadPage();
    overlay.dataset.entrance = "running";
    fonts.arrive();
    await Promise.resolve();
    await Promise.resolve();
    expect(overlay.dataset.rise).toBeUndefined();
  });
});
