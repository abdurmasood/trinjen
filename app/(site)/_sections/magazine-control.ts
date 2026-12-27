import { isShown, visiblePagesOf, type EntranceState } from "./magazine-entrance";

/**
 * What the magazine offers beside itself: a way in at its front cover, and ways to
 * turn once it is open. Nothing while it plays its entrance, or if it can't open.
 */
export function offeredControl(state: EntranceState): "open" | "turn" | undefined {
  if (state.phase !== "done" || !isShown(state)) return undefined;
  return visiblePagesOf(state).includes(0) ? "open" : "turn";
}

/** As printed, counting from one: "2–3" for a spread, "1" for a cover. */
export function pageNumbers(visiblePages: number[]) {
  return visiblePages.map((page) => page + 1).join("–");
}
