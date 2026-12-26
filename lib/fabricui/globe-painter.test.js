import { afterEach, beforeEach, expect, test } from "bun:test";
import { createGlobePainter } from "./globe-painter";

const originals = ["Worker", "OffscreenCanvas"].map((name) => [name, globalThis[name]]);
let workers, shown;
const canvas = {
  getContext: () => ({ transferFromImageBitmap: (picture) => shown.push(picture) }),
};

beforeEach(() => {
  shown = [];
  workers = [];
  globalThis.OffscreenCanvas = class {};
  globalThis.Worker = class {
    asked = [];
    constructor() {
      workers.push(this);
    }
    postMessage(state) {
      this.asked.push(state);
    }
    terminate() {
      this.isStopped = true;
    }
  };
});
afterEach(() => originals.forEach(([name, value]) => (globalThis[name] = value)));

test("skips to the newest frame when the worker falls behind", () => {
  const painter = createGlobePainter(canvas);
  const [worker] = workers;
  ["a", "b", "c"].forEach((state) => painter.draw(state));
  expect(worker.asked).toEqual(["a"]);
  worker.onmessage({ data: "picture of a" });
  expect(shown).toEqual(["picture of a"]);
  expect(worker.asked).toEqual(["a", "c"]);
});

test("stops its worker when the globe goes", () => {
  createGlobePainter(canvas).destroy();
  expect(workers[0].isStopped).toBe(true);
});
