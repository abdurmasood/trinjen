import { afterEach, beforeEach, expect, jest, test } from "bun:test";
import { buildWhenQuiet } from "./build-when-quiet";

const globalNames = ["window", "document", "MutationObserver"];
const originals = globalNames.map((name) => [name, globalThis[name]]);
let page;

beforeEach(() => {
  jest.useFakeTimers();
  page = new EventTarget();
  page.setTimeout = (...args) => setTimeout(...args);
  page.clearTimeout = (id) => clearTimeout(id);
  globalThis.window = page;
  globalThis.document = { readyState: "complete", querySelector: () => null };
  globalThis.MutationObserver = class {
    observe() {}
    disconnect() {}
  };
});

afterEach(() => {
  jest.useRealTimers();
  originals.forEach(([name, value]) => (globalThis[name] = value));
});

async function pass(milliseconds) {
  jest.advanceTimersByTime(milliseconds);
  for (let i = 0; i < 10; i++) await Promise.resolve();
}
const offer = (build = async () => {}) => ({
  download: jest.fn(async () => {}),
  build: jest.fn(build),
});

test("downloads straight away, but builds only once scrolling stops", async () => {
  const work = offer();
  buildWhenQuiet(work);
  await pass(1);
  expect(work.download).toHaveBeenCalledTimes(1);

  await pass(1500);
  page.dispatchEvent(new Event("scroll"));
  await pass(1500);
  expect(work.build).not.toHaveBeenCalled();
  await pass(500);
  expect(work.build).toHaveBeenCalledTimes(1);
});

test("settles for a brief pause when hurried, but still not mid-scroll", async () => {
  const work = offer();
  const quiet = buildWhenQuiet(work);
  await pass(1);
  quiet.hurry();
  for (let i = 0; i < 5; i++) {
    await pass(100);
    page.dispatchEvent(new Event("scroll"));
  }
  expect(work.build).not.toHaveBeenCalled();
  await pass(150);
  expect(work.build).toHaveBeenCalledTimes(1);
});

test("runs one build at a time", async () => {
  let finishFirst;
  const first = offer(() => new Promise((resolve) => (finishFirst = resolve)));
  const second = offer();
  buildWhenQuiet(first);
  buildWhenQuiet(second);
  await pass(1);
  await pass(2000);
  expect(first.build).toHaveBeenCalledTimes(1);
  expect(second.build).not.toHaveBeenCalled();

  finishFirst();
  await pass(0);
  await pass(2000);
  expect(second.build).toHaveBeenCalledTimes(1);
});

test("still builds when the download fails, and never once stopped", async () => {
  const failing = { ...offer(), download: () => Promise.reject(new Error("offline")) };
  const stopped = offer();
  buildWhenQuiet(failing);
  const quiet = buildWhenQuiet(stopped);
  await pass(1);
  quiet.stop();
  await pass(5000);
  expect(failing.build).toHaveBeenCalledTimes(1);
  expect(stopped.build).not.toHaveBeenCalled();
});

test("builds mid-scroll when it can't wait for a pause", async () => {
  const work = offer();
  buildWhenQuiet({ ...work, canInterruptScroll: true });
  await pass(1);
  for (let i = 0; i < 5; i++) {
    await pass(100);
    page.dispatchEvent(new Event("scroll"));
  }
  expect(work.build).toHaveBeenCalledTimes(1);
});

test("waits for a slow download and the entrance, even when it can interrupt a scroll", async () => {
  const entrance = { dataset: { entrance: "running" } };
  let entranceChanged;
  globalThis.document.querySelector = () => entrance;
  globalThis.MutationObserver = class {
    constructor(onChange) {
      this.onChange = onChange;
    }
    observe() {
      entranceChanged = this.onChange;
    }
    disconnect() {}
  };
  let finishDownload;
  const work = {
    ...offer(),
    download: () => new Promise((resolve) => (finishDownload = resolve)),
  };
  buildWhenQuiet({ ...work, canInterruptScroll: true });
  await pass(5000);
  entrance.dataset.entrance = "done";
  entranceChanged();
  await pass(5000);
  expect(work.build).not.toHaveBeenCalled();

  finishDownload();
  await pass(0);
  await pass(150);
  expect(work.build).toHaveBeenCalledTimes(1);
});

test("never builds during another build, even when it can interrupt a scroll", async () => {
  let finishFirst;
  const first = offer(() => new Promise((resolve) => (finishFirst = resolve)));
  const second = offer();
  buildWhenQuiet({ ...first, canInterruptScroll: true });
  buildWhenQuiet({ ...second, canInterruptScroll: true });
  await pass(1);
  await pass(1000);
  expect(first.build).toHaveBeenCalledTimes(1);
  expect(second.build).not.toHaveBeenCalled();

  finishFirst();
  await pass(0);
  await pass(150);
  expect(second.build).toHaveBeenCalledTimes(1);
});
