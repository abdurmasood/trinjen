import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { keepHeroHeight } from "./hero-height";

const GLOBALS = ["window", "matchMedia", "getComputedStyle"];
const originals = GLOBALS.map((name) => [name, globalThis[name]]);

let screen;
let hero;

/** Stands in for an in-app browser, where 100svh follows the visible height. */
function resizeTo(width, height) {
  Object.assign(screen, { innerWidth: width, height });
  screen.dispatchEvent(new Event("resize"));
}

function openPage({ isTouch = true } = {}) {
  globalThis.matchMedia = () => ({ matches: isTouch });
  return keepHeroHeight(hero);
}

beforeEach(() => {
  screen = Object.assign(new EventTarget(), { innerWidth: 390, height: 660 });
  hero = { style: { height: "" } };
  globalThis.window = screen;
  globalThis.getComputedStyle = (element) => ({
    height: element.style.height || `${screen.height}px`,
  });
});

afterEach(() => {
  for (const [name, value] of originals) globalThis[name] = value;
});

describe("keepHeroHeight", () => {
  test("keeps its height when the browser's bars hide and return", () => {
    openPage();
    resizeTo(390, 740);
    expect(hero.style.height).toBe("660px");
    resizeTo(390, 660);
    expect(hero.style.height).toBe("660px");
  });

  test("shrinks when bars first appear after the page opened", () => {
    openPage();
    resizeTo(390, 600);
    expect(hero.style.height).toBe("600px");
  });

  test("measures again when the phone is rotated", () => {
    openPage();
    resizeTo(844, 340);
    expect(hero.style.height).toBe("340px");
    resizeTo(390, 740);
    expect(hero.style.height).toBe("740px");
  });

  test("leaves the height to CSS without a touch screen", () => {
    openPage({ isTouch: false });
    resizeTo(390, 740);
    expect(hero.style.height).toBe("");
  });

  test("stops and gives the height back to CSS on cleanup", () => {
    const stop = openPage();
    stop();
    resizeTo(844, 340);
    expect(hero.style.height).toBe("");
  });
});
