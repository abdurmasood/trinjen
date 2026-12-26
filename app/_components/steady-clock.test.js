import { expect, test } from "bun:test";
import { createSteadyClock } from "./steady-clock";

/** Runs the clock over frames `gap` apart, each up to a millisecond off. */
function run(clock, start, gap, count) {
  const wobble = [0, -0.9, 0.7, 0.2, -0.4, 1, -0.7, 0.3];
  const times = Array.from({ length: count }, (_, i) => start + i * gap + wobble[i % 8]);
  return { times, steady: times.map(clock) };
}
const gapsOf = (times) => times.slice(1).map((time, i) => time - times[i]);

test("evens out frames that are a little early or late", () => {
  const { times, steady } = run(createSteadyClock(), 1000, 8.33, 120);
  const settled = gapsOf(steady).slice(20);
  expect(Math.max(...settled) - Math.min(...settled)).toBeLessThan(0.6);
  expect(Math.abs(steady.at(-1) - times.at(-1))).toBeLessThan(5);
});

test("covers the time a missed frame took", () => {
  const clock = createSteadyClock();
  const { steady } = run(clock, 1000, 8.33, 40);
  expect(clock(1000 + 42 * 8.33) - steady.at(-1)).toBeGreaterThan(20);
});

test("follows the screen to a new refresh rate", () => {
  const clock = createSteadyClock();
  run(clock, 0, 8.33, 40);
  const { steady } = run(clock, 40 * 8.33, 16.67, 60);
  expect(gapsOf(steady).at(-1)).toBeCloseTo(16.67, 0);
});

test("starts again after a pause, and never runs backwards", () => {
  const clock = createSteadyClock();
  const { steady } = run(clock, 0, 8.33, 60);
  expect(Math.min(...gapsOf(steady))).toBeGreaterThan(0);
  expect(clock(9000)).toBe(9000);
});
