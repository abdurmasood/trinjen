import { afterEach, beforeEach, expect, jest, test } from "bun:test";
import { restWhileScrolling } from "./rest-while-scrolling";

const globalNames = ["window", "document", "PointerEvent"];
const originals = globalNames.map((name) => [name, globalThis[name]]);
let page, sent, stop;

/** A listener the browser would call: `isTrusted` can't be set on a real event. */
function listenersOf() {
  const listeners = {};
  return {
    addEventListener: (type, listener) => (listeners[type] = listener),
    fire: (type, event) => listeners[type]?.(event),
  };
}
const move = (over = {}) => ({
  pointerType: "mouse",
  isTrusted: true,
  clientX: 5,
  clientY: 5,
  buttons: 0,
  target: "paper",
  stopPropagation: jest.fn(),
  ...over,
});

beforeEach(() => {
  jest.useFakeTimers();
  sent = [];
  const paper = { dispatchEvent: (event) => sent.push(event.type) };
  page = listenersOf();
  page.setTimeout = (...args) => setTimeout(...args);
  page.clearTimeout = (id) => clearTimeout(id);
  globalThis.window = page;
  globalThis.document = { elementFromPoint: () => paper, documentElement: listenersOf() };
  globalThis.PointerEvent = class {
    constructor(type) {
      this.type = type;
    }
  };
  stop = restWhileScrolling({ contains: () => true, querySelectorAll: () => [paper] });
});

afterEach(() => {
  stop();
  jest.useRealTimers();
  originals.forEach(([name, value]) => (globalThis[name] = value));
});

test("takes the mouse away for a scroll and brings it back after", () => {
  page.fire("pointermove", move());
  page.fire("scroll");
  page.fire("scroll");
  expect(sent).toEqual(["pointerleave"]);
  jest.advanceTimersByTime(150);
  expect(sent).toEqual(["pointerleave", "pointermove"]);
});

test("holds back mouse moves during a scroll, but not a page being dragged", () => {
  const before = move();
  page.fire("pointermove", before);
  page.fire("scroll");
  const during = move();
  const dragging = move({ buttons: 1 });
  page.fire("pointermove", during);
  page.fire("pointermove", dragging);
  expect(before.stopPropagation).not.toHaveBeenCalled();
  expect(during.stopPropagation).toHaveBeenCalled();
  expect(dragging.stopPropagation).not.toHaveBeenCalled();
});

test("leaves the magazine alone when the mouse has left the window", () => {
  page.fire("pointermove", move());
  document.documentElement.fire("pointerleave");
  page.fire("scroll");
  jest.advanceTimersByTime(150);
  expect(sent).toEqual([]);
});
