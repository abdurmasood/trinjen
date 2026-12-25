import { expect, test } from "bun:test";
import { createWheelGesture } from "./wheel-gesture";

/** Feeds [deltaX, deltaY, time] events to one gesture reader and returns its last answer. */
function lastAxis(events) {
  const axisOf = createWheelGesture();
  return events.map(([deltaX, deltaY, now]) => axisOf({ deltaX, deltaY }, now)).at(-1);
}

test("leaves a stray sideways nudge undecided", () => {
  expect(lastAxis([[2, 0, 0]])).toBeNull();
});

test("never adds up nudges that come from separate gestures", () => {
  expect(lastAxis([[4, 0, 0], [4, 2, 500], [4, 2, 1000]])).toBeNull();
});

test("keeps a vertical scroll vertical when it drifts sideways", () => {
  expect(lastAxis([[1, 20, 0], [30, 5, 16], [30, 5, 32]])).toBe("vertical");
});

test("reads a diagonal scroll as vertical", () => {
  expect(lastAxis([[15, 12, 0]])).toBe("vertical");
});

test("reads a clear sideways swipe in either direction", () => {
  expect(lastAxis([[6, 1, 0], [6, 1, 16]])).toBe("sideways");
  expect(lastAxis([[-6, 1, 0], [-6, 1, 16]])).toBe("sideways");
});

test("decides again after a pause", () => {
  expect(lastAxis([[0, 40, 0], [20, 0, 500]])).toBe("sideways");
});
