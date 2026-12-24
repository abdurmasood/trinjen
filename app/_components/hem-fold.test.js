import { describe, expect, test } from "bun:test";
import { foldHem, HEM_SIZES, hemSizeAtScroll } from "./hem-fold";
import { whatsappLink } from "./whatsapp-link";

// Measured in the browser: right and bottom edges of the title, the small text
// and the chalk line under it, from the turned corner.
const CHALK_CORNERS = {
  desktop: [[194, 72], [136, 94], [136, 101]],
  phone: [[156, 58], [128, 79], [128, 86]],
};

const farthestPoint = (path) =>
  Math.max(...[...path.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => Number(x) + Number(y)));

describe("foldHem", () => {
  test("cloth and page meet along the same fold", () => {
    const fold = foldHem(200);
    expect(fold.page.startsWith("M200 0Q107.1 107.1 0 200")).toBe(true);
    expect(fold.flap.endsWith("L0 200Q107.1 107.1 200 0Z")).toBe(true);
  });

  test("runs the page past the hero's edges, so part-pixel sizes leave no dark line", () => {
    expect(foldHem(287.37).page).toContain("L0 289.4L289.4 289.4L289.4 0Z");
  });

  test("keeps the stitches in place as more cloth is turned", () => {
    const [first] = foldHem(200).tacking.match(/^M\S+ /);
    expect(foldHem(300).tacking.startsWith(first)).toBe(true);
  });

  test("keeps every stitch on the cloth", () => {
    for (const size of [80, 150, 236, 280, 314]) {
      expect(farthestPoint(foldHem(size).tacking || "0 0")).toBeLessThan(size);
    }
  });

  test("draws valid paths when closed", () => {
    expect(Object.values(foldHem(0)).join("")).not.toMatch(/NaN|Infinity/);
  });

  test.each(["desktop", "phone"])("fits the chalk on the cloth at rest on %s", (screen) => {
    for (const [right, bottom] of CHALK_CORNERS[screen]) {
      expect(right + bottom).toBeLessThan(HEM_SIZES[screen].rest);
    }
  });
});

describe("hemSizeAtScroll", () => {
  test("leaves the hem as it is at the top of the page", () => {
    expect(hemSizeAtScroll(280, 0, 800)).toBe(280);
  });

  test("folds it in step with scrolling, and shuts it at 35% of the hero", () => {
    expect(hemSizeAtScroll(280, 140, 800)).toBeCloseTo(140);
    expect(hemSizeAtScroll(280, 280, 800)).toBe(0);
  });

  test("keeps it shut further down, even when hovered", () => {
    expect(hemSizeAtScroll(HEM_SIZES.desktop.open, 2000, 800)).toBe(0);
  });

  test("doesn't grow it when a phone bounces past the top", () => {
    expect(hemSizeAtScroll(236, -60, 800)).toBe(236);
  });
});

test("the WhatsApp link carries the message", () => {
  const link = new URL(whatsappLink("Hello & welcome"));
  expect(link.origin).toBe("https://wa.me");
  expect(link.searchParams.get("text")).toBe("Hello & welcome");
});
