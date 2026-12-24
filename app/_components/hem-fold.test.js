import { describe, expect, test } from "bun:test";
import { foldHem, HEM_SIZES } from "./hem-fold";
import { whatsappLink } from "./whatsapp-link";

// Measured in the browser: right and bottom edges of each line, from the turned corner.
const TEXT_CORNERS = {
  desktop: [[178, 62], [126, 87]],
  phone: [[149, 52], [122, 75]],
};

describe("foldHem", () => {
  test("cloth and page meet along the same fold", () => {
    const fold = foldHem(200);
    const sharedFold = "M200 0Q107.1 107.1 0 200";
    expect(fold.flap.startsWith(sharedFold)).toBe(true);
    expect(fold.page.startsWith(sharedFold)).toBe(true);
  });

  test("runs the page past the hero's edges, so part-pixel sizes leave no dark line", () => {
    expect(foldHem(287.37).page).toContain("L0 289.4L289.4 289.4L289.4 0Z");
  });

  test("leaves out the stitching while the fold is too small for it", () => {
    expect(foldHem(89).stitch).toBe("");
    expect(foldHem(90).stitch).not.toBe("");
  });

  test("draws valid paths when closed", () => {
    expect(Object.values(foldHem(0)).join("")).not.toMatch(/NaN|Infinity/);
  });

  test.each(["desktop", "phone"])("fits the text on the cloth at rest on %s", (screen) => {
    for (const [right, bottom] of TEXT_CORNERS[screen]) {
      expect(right + bottom).toBeLessThan(HEM_SIZES[screen].rest);
    }
  });
});

test("the WhatsApp link carries the message", () => {
  const link = new URL(whatsappLink("Hello & welcome"));
  expect(link.origin).toBe("https://wa.me");
  expect(link.searchParams.get("text")).toBe("Hello & welcome");
});
