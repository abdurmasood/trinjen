import { expect, test } from "bun:test";
import { nextStop, railPosition } from "./rail-position";

const size = { scrollWidth: 2000, clientWidth: 1400 };
const stops = [0, 520, 1040, 1560];
const furthest = 600;

test("the thread covers the share of the rail on screen and follows the scroll", () => {
  expect(railPosition({ ...size, scrollLeft: 0 })).toMatchObject({ seen: 0.7, progress: 0 });
  expect(railPosition({ ...size, scrollLeft: 300 }).progress).toBe(0.5);
  expect(railPosition({ ...size, scrollLeft: furthest }).progress).toBe(1);
});

test("the ends are recognised, even a fraction of a pixel short", () => {
  expect(railPosition({ ...size, scrollLeft: 0 })).toMatchObject({ isAtStart: true, isAtEnd: false });
  expect(railPosition({ ...size, scrollLeft: 300 })).toMatchObject({ isAtStart: false, isAtEnd: false });
  expect(railPosition({ ...size, scrollLeft: 599.4 })).toMatchObject({ isAtStart: false, isAtEnd: true });
});

test("springing past an end never pushes the thread off its line", () => {
  expect(railPosition({ ...size, scrollLeft: -80 }).progress).toBe(0);
  expect(railPosition({ ...size, scrollLeft: 680 }).progress).toBe(1);
});

test("a rail that fits is at both ends at once", () => {
  expect(railPosition({ scrollLeft: 0, scrollWidth: 1400, clientWidth: 1400 })).toEqual({
    seen: 1,
    progress: 0,
    isAtStart: true,
    isAtEnd: true,
  });
});

test("arrows move one card at a time", () => {
  expect(nextStop(stops, 0, "next")).toBe(520);
  expect(nextStop(stops, 519.6, "next")).toBe(1040);
  expect(nextStop(stops, 520, "prev")).toBe(0);
});

test("going back from the end skips no card", () => {
  expect(nextStop(stops, furthest, "prev")).toBe(520);
});

test("arrows at either end stay put", () => {
  expect(nextStop(stops, 1560, "next")).toBe(1560);
  expect(nextStop(stops, 0, "prev")).toBe(0);
});
