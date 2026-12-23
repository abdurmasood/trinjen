import { expect, test } from "bun:test";
import { buildPath } from "./liquid-arrow";

const geometry = { radius: 18, left: 100, right: 130, travel: 10, pillPath: "PILL" };
const countShapes = (path) => path.match(/Z/g).length;

test("joins the pill and the arrow circle at rest", () => {
  // The circle and one connecting outline; PILL stands in for the pill.
  expect(countShapes(buildPath(geometry, 0))).toBe(2);
});

test("leaves only the pill and the moved circle when fully open", () => {
  const path = buildPath(geometry, 1);
  expect(path.startsWith("PILL M 140 0 A 18 18")).toBe(true);
  expect(countShapes(path)).toBe(1);
});
