import { afterEach, beforeEach, expect, jest, test } from "bun:test";
import { whenSettled } from "./when-settled";

const globalNames = ["window", "document", "MutationObserver"];
const originals = globalNames.map((name) => [name, globalThis[name]]);
let entrance, onSettled, notifyEntrance, page;

beforeEach(() => {
  jest.useFakeTimers();
  onSettled = jest.fn();
  entrance = { dataset: { entrance: "idle" } };
  page = new EventTarget();
  page.setTimeout = (...args) => setTimeout(...args);
  page.clearTimeout = (id) => clearTimeout(id);
  globalThis.window = page;
  globalThis.document = {
    readyState: "complete",
    querySelector: () => entrance,
  };
  globalThis.MutationObserver = class {
    constructor(callback) {
      notifyEntrance = callback;
    }
    observe() {}
    disconnect() {
      notifyEntrance = () => {};
    }
  };
});

afterEach(() => {
  jest.useRealTimers();
  originals.forEach(([name, value]) => {
    if (value === undefined) delete globalThis[name];
    else globalThis[name] = value;
  });
});

test("waits for two seconds without scrolling", () => {
  whenSettled(onSettled);
  jest.advanceTimersByTime(1900);
  page.dispatchEvent(new Event("scroll"));
  jest.advanceTimersByTime(1900);
  expect(onSettled).not.toHaveBeenCalled();
  jest.advanceTimersByTime(100);
  expect(onSettled).toHaveBeenCalledTimes(1);
});

test("waits for the entrance to finish", () => {
  entrance.dataset.entrance = "running";
  whenSettled(onSettled);
  jest.advanceTimersByTime(10000);
  expect(onSettled).not.toHaveBeenCalled();
  entrance.dataset.entrance = "done";
  notifyEntrance();
  jest.advanceTimersByTime(2000);
  expect(onSettled).toHaveBeenCalledTimes(1);
});

test("waits for the page to load", () => {
  document.readyState = "interactive";
  whenSettled(onSettled);
  jest.advanceTimersByTime(10000);
  expect(onSettled).not.toHaveBeenCalled();
  document.readyState = "complete";
  page.dispatchEvent(new Event("load"));
  jest.advanceTimersByTime(2000);
  expect(onSettled).toHaveBeenCalledTimes(1);
});

test("calls back once, and never after being stopped", () => {
  whenSettled(onSettled);
  jest.advanceTimersByTime(2000);
  page.dispatchEvent(new Event("scroll"));
  jest.advanceTimersByTime(5000);
  expect(onSettled).toHaveBeenCalledTimes(1);

  const stop = whenSettled(onSettled);
  stop();
  page.dispatchEvent(new Event("scroll"));
  jest.advanceTimersByTime(5000);
  expect(onSettled).toHaveBeenCalledTimes(1);
});
