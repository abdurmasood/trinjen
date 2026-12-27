import { expect, test } from "bun:test";
import { CATALOGUE_PAGES } from "./catalogue-pages";
import {
  entranceReducer,
  INITIAL_ENTRANCE,
  isShown,
  riffleTimes,
  visiblePagesOf,
} from "./magazine-entrance";

const pageCount = CATALOGUE_PAGES.length;
const near = { type: "near", isSpread: true, prefersReducedMotion: false };
const settleAll = CATALOGUE_PAGES.map((_, page) => ({
  type: "pageSettled",
  page,
  pageCount,
}));
const after = (...actions) => actions.reduce(entranceReducer, INITIAL_ENTRANCE);
const riffling = [near, ...settleAll, { type: "ready" }, { type: "riffle" }];

test("the riffle has exactly enough turns to reach the front cover", () => {
  const spread = after(near).entrance;
  const single = after({ ...near, isSpread: false }).entrance;
  // A spread is two pages, so its last one, 3–4, is two turns from the cover.
  expect(spread.gaps.length).toBe((spread.openPages[0] + 1) / 2);
  expect(single.gaps.length).toBe(single.openPages[0]);
});

test("the magazine opens on a piece, not a cover", () => {
  for (const isSpread of [true, false]) {
    const { openPages } = after({ ...near, isSpread }).entrance;
    expect(Math.min(...openPages)).toBeGreaterThan(0);
    expect(Math.max(...openPages)).toBeLessThan(pageCount - 1);
  }
});

test("the turns slow down towards the cover", () => {
  expect(riffleTimes(after(near).entrance)).toEqual([250, 530]);
  const { gaps } = after({ ...near, isSpread: false }).entrance;
  expect(gaps).toEqual(gaps.toSorted((a, b) => a - b));
});

test("the magazine stays hidden until every page has loaded", () => {
  expect(isShown(after(near, { type: "ready" }, ...settleAll.slice(1)))).toBe(false);
  const open = after(near, { type: "ready" }, ...settleAll);
  expect(isShown(open)).toBe(true);
  expect(visiblePagesOf(open)).toEqual([3, 4]);
});

test("the riffle ends at the cover and does not start again", () => {
  const midway = after(...riffling, { type: "turned", visiblePages: [1, 2] });
  expect(midway.phase).toBe("riffling");
  const closed = entranceReducer(midway, { type: "turned", visiblePages: [0] });
  expect(closed.phase).toBe("done");
  expect(entranceReducer(closed, { type: "riffle" })).toBe(closed);
});

test("stopping the riffle leaves the reader where it had got to", () => {
  const stopped = after(...riffling, { type: "stop", visiblePages: [3, 4] });
  expect(stopped.phase).toBe("done");
  expect(visiblePagesOf(stopped)).toEqual([3, 4]);
});

test("slow pages end on the cover, shown only once it has loaded", () => {
  const closed = after(near, { type: "ready" }, { type: "close" });
  expect(visiblePagesOf(closed)).toEqual([0]);
  expect(isShown(closed)).toBe(false);
  expect(isShown(entranceReducer(closed, settleAll[0]))).toBe(true);
});

test("reduced motion goes straight to the closed cover", () => {
  const state = after({ ...near, prefersReducedMotion: true });
  expect(state.phase).toBe("done");
  expect(visiblePagesOf(state)).toEqual([0]);
});

test("leaving the page keeps the reader's place, and closes a riffle", () => {
  const reading = after(...riffling, { type: "stop", visiblePages: [3, 4] });
  const kept = entranceReducer(reading, { type: "leave" });
  expect(kept.phase).toBe("done");
  expect(visiblePagesOf(kept)).toEqual([3, 4]);
  const midway = after(...riffling, { type: "turned", visiblePages: [1, 2] });
  const left = entranceReducer(midway, { type: "leave" });
  expect(left.phase).toBe("done");
  expect(visiblePagesOf(left)).toEqual([0]);
  expect(after(near, { type: "leave" })).toBe(INITIAL_ENTRANCE);
});

test("on return the cover stands in until the magazine has loaded again", () => {
  const stopped = after(...riffling, { type: "stop", visiblePages: [3, 4] });
  for (const left of [stopped, after(...riffling)]) {
    const returned = entranceReducer(left, { type: "leave" });
    expect(isShown(returned)).toBe(false);
    const reloaded = [{ type: "ready" }, ...settleAll].reduce(entranceReducer, returned);
    expect(isShown(reloaded)).toBe(true);
  }
});

test("a magazine left shut does not slide into place on return", () => {
  const shut = after(...riffling, { type: "turned", visiblePages: [0] });
  const returned = entranceReducer(shut, { type: "leave" });
  expect(returned.turnedTo).toBeUndefined();
  expect(visiblePagesOf(returned)).toEqual([0]);
});
