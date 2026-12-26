// Enough frames to see past the wobble, few enough to notice a new refresh rate.
const REMEMBERED_GAPS = 30;
// How much of the difference from the real time is made up on each frame.
const CATCH_UP = 0.02;
// After a pause this long the clock starts again from the real time.
const PAUSE_MS = 100;

/** The time between refreshes: the average gap, leaving out late frames. */
function refreshGap(gaps: number[]) {
  const middle = [...gaps].sort((a, b) => a - b)[gaps.length >> 1];
  const usual = gaps.filter((gap) => Math.abs(gap - middle) < middle * 0.4);
  return usual.reduce((sum, gap) => sum + gap, 0) / usual.length;
}

/**
 * Evens out the times the browser gives to animation frames. The screen refreshes
 * at a fixed rate, but those times can be a millisecond off either way, and a
 * scroll that trusts them goes too far on one frame and not far enough on the next.
 */
export function createSteadyClock() {
  const gaps: number[] = [];
  let lastTime = -Infinity;
  let steadyTime = 0;

  return (time: number) => {
    const gap = time - lastTime;
    if (gap <= 0) return steadyTime;
    lastTime = time;
    if (gap > PAUSE_MS) return (steadyTime = time);

    gaps.push(gap);
    if (gaps.length > REMEMBERED_GAPS) gaps.shift();
    const refresh = refreshGap(gaps);
    // A late frame has to cover the ones that were missed.
    const refreshes = Math.max(1, Math.round(gap / refresh));
    steadyTime += refreshes * refresh;
    steadyTime += (time - steadyTime) * CATCH_UP;
    return steadyTime;
  };
}

/** Makes Lenis use an even clock. It still asks for frames only while scrolling. */
export function steadyLenis(lenis: { raf: (time: number) => void }) {
  const raf = lenis.raf;
  const steady = createSteadyClock();
  lenis.raf = (time) => raf(steady(time));
  return () => {
    lenis.raf = raf;
  };
}
