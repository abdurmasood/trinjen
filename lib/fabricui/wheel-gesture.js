const GESTURE_GAP_MS = 200;       // a longer pause than this starts a new gesture
const DECIDING_TRAVEL_PX = 10;    // less than this is a stray nudge, not yet a direction
const SIDEWAYS_RATIO = 2;         // a diagonal scroll is someone moving down the page

/**
 * Reads which way a whole wheel gesture is going. One event can't tell: a vertical
 * trackpad scroll always has a few that lean sideways. Once decided, the direction
 * holds until the wheel pauses.
 * @returns {(event: { deltaX: number, deltaY: number }, now: number) => "sideways" | "vertical" | null}
 */
export function createWheelGesture() {
  let lastTime = -Infinity, x = 0, y = 0, axis = null;
  return ({ deltaX, deltaY }, now) => {
    if (now - lastTime > GESTURE_GAP_MS) { x = 0; y = 0; axis = null; }
    lastTime = now;
    x += deltaX;
    y += deltaY;
    if (!axis && Math.max(Math.abs(x), Math.abs(y)) >= DECIDING_TRAVEL_PX) {
      axis = Math.abs(x) > Math.abs(y) * SIDEWAYS_RATIO ? "sideways" : "vertical";
    }
    return axis;
  };
}
