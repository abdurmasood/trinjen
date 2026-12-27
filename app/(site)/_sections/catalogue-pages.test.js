import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { CATALOGUE_PAGES, PIECES } from "./catalogue-pages";

const ROOT = `${import.meta.dir}/../../..`;
const sections = readFileSync(`${ROOT}/catalogue-pages/pages.html`, "utf8")
  .split("<section")
  .slice(1);
// The coming soon page repeats in the magazine but is designed once.
const designedPages = [...new Set(CATALOGUE_PAGES)];
const idOf = (page) => page.src.match(/([^/]+)\.webp$/)[1];

test("each piece's photo and details face each other", () => {
  // The magazine shows the front cover alone, then pages 1–2, 3–4 and so on.
  PIECES.forEach(({ slug }, index) => {
    const spread = CATALOGUE_PAGES.slice(1 + index * 2, 3 + index * 2);
    expect(spread.map(idOf)).toEqual([slug, `${slug}-details`]);
  });
});

test("the back cover closes the magazine instead of facing a page", () => {
  expect(CATALOGUE_PAGES.length % 2).toBe(0);
  expect(idOf(CATALOGUE_PAGES.at(-1))).toBe("back-cover");
});

test("every page has an image and a description", () => {
  CATALOGUE_PAGES.forEach(({ src, alt }) => {
    expect(existsSync(`${ROOT}/public${src}`)).toBe(true);
    expect(alt).not.toBe("");
  });
});

test("screen readers get exactly the words printed on each page", () => {
  const printed = sections.map((section) =>
    [...section.matchAll(/<(h1|p)>(.*?)<\/\1>/g)].map((match) => match[2]),
  );
  expect(designedPages.map(({ text }) => text?.split("\n\n") ?? [])).toEqual(printed);
});

test("the page source is in reading order", () => {
  const ids = sections.map((section) => section.match(/id="([^"]+)"/)[1]);
  expect(designedPages.map(idOf)).toEqual(ids);
});
