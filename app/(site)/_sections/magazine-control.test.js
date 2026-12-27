import { expect, test } from "bun:test";
import { CATALOGUE_PAGES } from "./catalogue-pages";
import { offeredControl, pageNumbers } from "./magazine-control";
import { entranceReducer, INITIAL_ENTRANCE } from "./magazine-entrance";

const pageCount = CATALOGUE_PAGES.length;
const near = { type: "near", isSpread: true, prefersReducedMotion: false };
const ready = { type: "ready" };
const settleAll = CATALOGUE_PAGES.map((_, page) => ({
  type: "pageSettled",
  page,
  pageCount,
}));
const turned = (...visiblePages) => ({ type: "turned", visiblePages });
const controlAfter = (...actions) =>
  offeredControl(actions.reduce(entranceReducer, INITIAL_ENTRANCE));
const riffling = [near, ready, ...settleAll, { type: "riffle" }];

test("nothing is offered until the entrance has finished", () => {
  expect(controlAfter()).toBeUndefined();
  expect(controlAfter(near)).toBeUndefined();
  expect(controlAfter(near, ready, ...settleAll)).toBeUndefined();
  expect(controlAfter(...riffling, turned(1, 2))).toBeUndefined();
});

test("the closed cover offers a way in, and open pages offer ways to turn", () => {
  expect(controlAfter(...riffling, turned(0))).toBe("open");
  expect(controlAfter(...riffling, turned(0), turned(1, 2))).toBe("turn");
  expect(controlAfter(...riffling, turned(0), turned(pageCount - 1))).toBe("turn");
  expect(controlAfter(...riffling, turned(0), turned(1, 2), turned(0))).toBe("open");
});

test("stopping the riffle offers ways to turn from wherever it got to", () => {
  expect(controlAfter(...riffling, { type: "stop", visiblePages: [3, 4] })).toBe("turn");
});

test("a magazine that never loads offers no way in", () => {
  expect(controlAfter(near, { type: "close" })).toBeUndefined();
  expect(controlAfter({ ...near, prefersReducedMotion: true })).toBeUndefined();
});

test("a magazine that loads late offers a way in once its cover shows", () => {
  const late = [near, { type: "close" }, ready];
  expect(controlAfter(...late)).toBeUndefined();
  expect(controlAfter(...late, settleAll[0])).toBe("open");
});

test("returning to the page offers nothing until the magazine has loaded again", () => {
  const left = [...riffling, turned(0), turned(1, 2), { type: "leave" }];
  expect(controlAfter(...left)).toBeUndefined();
  expect(controlAfter(...left, ready, settleAll[0])).toBe("turn");
});

test("pages are numbered from one", () => {
  expect(pageNumbers([0])).toBe("1");
  expect(pageNumbers([1, 2])).toBe("2–3");
});
