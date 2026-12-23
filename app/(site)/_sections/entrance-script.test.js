import { describe, expect, test } from "bun:test";
import { ENTRANCE_SCRIPT, ENTRANCE_SCROLL_KEY } from "./entrance-script";

/** Runs the inline script against a stand-in page and returns the overlay's state. */
function loadPage({
  hash = "",
  navigation = "navigate",
  reducedMotion = false,
  storedScroll = null,
  storageBlocked = false,
} = {}) {
  const overlay = { dataset: { entrance: "idle" } };
  const timers = [];
  const page = {
    document: { currentScript: { previousElementSibling: overlay } },
    location: { hash },
    performance: { getEntriesByType: () => [{ type: navigation }] },
    sessionStorage: {
      getItem(key) {
        if (storageBlocked) throw new Error("storage is blocked");
        return key === ENTRANCE_SCROLL_KEY ? storedScroll : null;
      },
    },
    matchMedia: () => ({ matches: reducedMotion }),
    setTimeout: (callback, delay) => timers.push({ callback, delay }),
  };
  new Function(...Object.keys(page), ENTRANCE_SCRIPT)(...Object.values(page));
  return { overlay, timers };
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

  test("plays on a reload at the top", () => {
    expect(stateAfter({ navigation: "reload", storedScroll: "0" })).toBe("waiting");
  });

  test("skips on a reload mid-page", () => {
    expect(stateAfter({ navigation: "reload", storedScroll: "900" })).toBe("idle");
  });

  test("skips on back and forward", () => {
    expect(stateAfter({ navigation: "back_forward", storedScroll: "0" })).toBe("idle");
  });

  test("skips a reload without throwing when storage is blocked", () => {
    expect(stateAfter({ navigation: "reload", storageBlocked: true })).toBe("idle");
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
});
