import { whenSettled } from "./when-settled";

// Once it is nearly on screen, any pause in scrolling will do.
const PAUSE_MS = 150;
// A build that never reports back must not hold up the others.
const LONGEST_BUILD_MS = 4000;

let isBuilding = false;

type QuietBuild = {
  download: () => Promise<unknown>;
  build: () => Promise<unknown>;
  /** Builds once downloaded, even mid-scroll, for what is seen soon after arriving. */
  canInterruptScroll?: boolean;
};

/**
 * Downloads once the page has loaded, then builds when nobody is scrolling. Only
 * one build runs at a time, so two freezes never add up.
 */
export function buildWhenQuiet({
  download,
  build,
  canInterruptScroll = false,
}: QuietBuild) {
  let wait = canInterruptScroll ? PAUSE_MS : undefined;
  let isDownloaded = false;
  let isStopped = false;
  let stopWaiting = whenSettled(() => {
    const finish = () => {
      isDownloaded = true;
      waitForQuiet();
    };
    download().then(finish, finish);
  }, 0);

  function waitForQuiet() {
    if (isStopped) return;
    stopWaiting();
    stopWaiting = whenSettled(() => {
      if (isBuilding) return waitForQuiet();
      isBuilding = true;
      const tooLong = new Promise((resolve) => setTimeout(resolve, LONGEST_BUILD_MS));
      Promise.race([build(), tooLong]).finally(() => {
        isBuilding = false;
      });
    }, wait, { ignoresScroll: canInterruptScroll });
  }

  return {
    stop() {
      isStopped = true;
      stopWaiting();
    },
    /** Settles for a brief pause, as it is about to be seen. */
    hurry() {
      if (wait === PAUSE_MS) return;
      wait = PAUSE_MS;
      if (isDownloaded) waitForQuiet();
    },
  };
}
