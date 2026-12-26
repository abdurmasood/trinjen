/** Work that freezes the page for a moment, so it is best done when nothing moves. */
type HeavyWork = {
  /** Fetches what `build` needs, without freezing anything. */
  download: () => Promise<unknown>;
  build: () => Promise<unknown>;
};

const offered = new Set<HeavyWork>();

/** Offers work to the entrance, which does it while its wordmark stands still. */
export function offerHeavyWork(work: HeavyWork) {
  offered.add(work);
  return () => {
    offered.delete(work);
  };
}

/** Takes up whatever work is offered, in steps the entrance can time. */
export function planHeavyWork() {
  let downloads: { work: HeavyWork; downloaded: Promise<unknown> }[] = [];
  let built: Promise<unknown> = Promise.resolve();
  let isTooLate = false;

  return {
    download() {
      downloads = [...offered].map((work) => ({
        work,
        downloaded: work.download(),
      }));
    },
    build() {
      // Settled, as one failure must not hold up the entrance or the others.
      built = Promise.allSettled(
        downloads.map(({ work, downloaded }) =>
          downloaded.then(() => (isTooLate ? undefined : work.build())),
        ),
      );
    },
    /** Waits for the builds, but not for long. Any that hasn't begun never will. */
    async finish(longestWait: number) {
      const deadline = new Promise((resolve) => setTimeout(resolve, longestWait));
      await Promise.race([built, deadline]);
      isTooLate = true;
    },
  };
}
