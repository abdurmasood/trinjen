import { expect, test } from "bun:test";
import { outlinePaths } from "./consultation-drawing";

const box = { width: 400, height: 100, dividerX: 340, lineWidth: 1 };

test("draws the frame clockwise from the top left corner", () => {
  expect(outlinePaths(box).frame).toBe("M0 0.5H399.5V99.5H0.5V0.5");
});

test("draws the divider from top to bottom over the arrow's border", () => {
  expect(outlinePaths(box).divider).toBe("M340.5 0.5V99.5");
});

test("follows borders that display scaling has made thinner", () => {
  const { frame, divider } = outlinePaths({ ...box, lineWidth: 0.5 });
  expect(frame).toBe("M0 0.25H399.75V99.75H0.25V0.25");
  expect(divider).toBe("M340.25 0.25V99.75");
});
