import { expect, test } from "bun:test";
import { SIGNATURE_SIZE, fitSignature } from "./signature-strokes";

const { width, height } = SIGNATURE_SIZE;

test.each([200, width, 380])("keeps the whole line inside a pad %ipx wide", (padWidth) => {
  const padHeight = (padWidth * height) / width;
  const points = fitSignature(padWidth).flat();
  expect(points.length).toBeGreaterThan(0);
  for (const { x, y, w } of points) {
    expect(Math.min(x, y) - w / 2).toBeGreaterThanOrEqual(0);
    expect(x + w / 2).toBeLessThanOrEqual(padWidth);
    expect(y + w / 2).toBeLessThanOrEqual(padHeight);
  }
});

test("moves the pen in steps too small to see as hops", () => {
  for (const stroke of fitSignature(380)) {
    const steps = stroke.slice(1).map(({ x, y }, i) => Math.hypot(x - stroke[i].x, y - stroke[i].y));
    expect(Math.max(...steps)).toBeLessThanOrEqual(2);
  }
});

test("starts and ends where the pen did", () => {
  const [stroke] = fitSignature(width);
  expect(stroke[0]).toEqual({ x: 65.5, y: 8, w: 2 });
  expect(stroke.at(-1)).toEqual({ x: 317.2, y: 34.8, w: 2.59 });
});
