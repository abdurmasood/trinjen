import { afterEach, beforeEach, expect, jest, test } from "bun:test";
import { offerHeavyWork, planHeavyWork } from "./heavy-work";

let finishDownload, finishBuild, work, withdraw;

const settle = async () => {
  for (let i = 0; i < 10; i++) await Promise.resolve();
};

beforeEach(() => {
  jest.useFakeTimers();
  work = {
    download: jest.fn(() => new Promise((resolve) => (finishDownload = resolve))),
    build: jest.fn(() => new Promise((resolve) => (finishBuild = resolve))),
  };
  withdraw = offerHeavyWork(work);
});

afterEach(() => {
  withdraw();
  jest.useRealTimers();
});

test("waits for the build to finish", async () => {
  const onFinished = jest.fn();
  const plan = planHeavyWork();
  plan.download();
  finishDownload();
  plan.build();
  plan.finish(700).then(onFinished);
  await settle();
  expect(work.build).toHaveBeenCalledTimes(1);
  expect(onFinished).not.toHaveBeenCalled();
  finishBuild();
  await settle();
  expect(onFinished).toHaveBeenCalledTimes(1);
});

test("gives up on a slow download, and never builds afterwards", async () => {
  const onFinished = jest.fn();
  const plan = planHeavyWork();
  plan.download();
  plan.build();
  plan.finish(700).then(onFinished);
  jest.advanceTimersByTime(700);
  await settle();
  expect(onFinished).toHaveBeenCalledTimes(1);
  finishDownload();
  await settle();
  expect(work.build).not.toHaveBeenCalled();
});

test("does not wait when nothing was offered", async () => {
  withdraw();
  const onFinished = jest.fn();
  const plan = planHeavyWork();
  plan.download();
  plan.build();
  plan.finish(700).then(onFinished);
  await settle();
  expect(onFinished).toHaveBeenCalledTimes(1);
});

test("does the rest when one download fails", async () => {
  const withdrawBroken = offerHeavyWork({
    download: () => Promise.reject(new Error("offline")),
    build: jest.fn(),
  });
  const onFinished = jest.fn();
  const plan = planHeavyWork();
  plan.download();
  finishDownload();
  plan.build();
  plan.finish(700).then(onFinished);
  await settle();
  expect(work.build).toHaveBeenCalledTimes(1);
  finishBuild();
  await settle();
  expect(onFinished).toHaveBeenCalledTimes(1);
  withdrawBroken();
});
