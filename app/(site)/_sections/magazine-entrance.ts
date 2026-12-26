// The magazine is already open when it scrolls into view, then its pages flick
// shut to the front cover, which shows that they turn.

type Entrance = {
  /** The pages it opens at, near the back. */
  openPages: number[];
  /** Multiplies the speed of every turn, the reader's own included. */
  speed: number;
  /** Milliseconds between turns: quick at first, slowing into the cover. */
  gaps: number[];
};

const SPREAD: Entrance = {
  openPages: [9, 10],
  speed: 1.15,
  gaps: [0, 110, 130, 180, 280],
};
// Single pages take more turns to close, so there are fewer and they go faster.
const SINGLE: Entrance = {
  openPages: [8],
  speed: 1.7,
  gaps: [0, 80, 80, 85, 95, 115, 150, 220],
};
const RIFFLE_DELAY = 250;
const FRONT_COVER = 0;

export type EntranceState = {
  /** `idle` until it is almost on screen, and `done` once the reader has control. */
  phase: "idle" | "loading" | "open" | "riffling" | "done";
  entrance: Entrance;
  isReady: boolean;
  /** Pages that have loaded, or failed to. */
  settledPages: number[];
  /** Unset until the first turn. */
  turnedTo?: number[];
};

export type EntranceAction =
  | { type: "near"; isSpread: boolean; prefersReducedMotion: boolean }
  | { type: "ready" }
  | { type: "pageSettled"; page: number; pageCount: number }
  | { type: "riffle" }
  | { type: "turned"; visiblePages: number[] }
  | { type: "stop"; visiblePages: number[] }
  | { type: "close" }
  | { type: "leave" };

export const INITIAL_ENTRANCE: EntranceState = {
  phase: "idle",
  entrance: SPREAD,
  isReady: false,
  settledPages: [],
};

export function entranceReducer(
  state: EntranceState,
  action: EntranceAction,
): EntranceState {
  switch (action.type) {
    case "near":
      return {
        ...state,
        phase: action.prefersReducedMotion ? "done" : "loading",
        entrance: action.isSpread ? SPREAD : SINGLE,
      };
    case "ready":
      return { ...state, isReady: true };
    case "pageSettled":
      return settlePage(state, action.page, action.pageCount);
    case "riffle":
      return state.phase === "open" ? { ...state, phase: "riffling" } : state;
    case "turned":
      return turn(state, action.visiblePages);
    case "stop":
      return isEntering(state)
        ? { ...state, phase: "done", turnedTo: action.visiblePages }
        : state;
    case "close":
      return close(state);
    case "leave":
      return leave(state);
  }
}

/** When each page starts to turn, in milliseconds from the start. */
export function riffleTimes({ gaps }: Entrance) {
  let time = RIFFLE_DELAY;
  return gaps.map((gap) => (time += gap));
}

export function visiblePagesOf({ phase, entrance, turnedTo }: EntranceState) {
  return turnedTo ?? (phase === "done" ? [FRONT_COVER] : entrance.openPages);
}

/** Whether the 3D magazine can be seen without any page it shows being blank. */
export function isShown({ phase, isReady, settledPages }: EntranceState) {
  if (phase === "done") return isReady && settledPages.includes(FRONT_COVER);
  return isEntering({ phase });
}

export function isEntering({ phase }: Pick<EntranceState, "phase">) {
  return phase === "open" || phase === "riffling";
}

function settlePage(state: EntranceState, page: number, pageCount: number) {
  if (state.settledPages.includes(page)) return state;
  const settledPages = [...state.settledPages, page];
  const isOpen = state.phase === "loading" && settledPages.length === pageCount;
  return { ...state, settledPages, phase: isOpen ? "open" : state.phase };
}

/** The riffle ends at the cover. Any turn before it starts is the reader's own. */
function turn(state: EntranceState, visiblePages: number[]): EntranceState {
  if (state.phase === "loading") return state;
  const isDone = state.phase === "open" || visiblePages.includes(FRONT_COVER);
  return {
    ...state,
    phase: isDone ? "done" : state.phase,
    turnedTo: visiblePages,
  };
}

function close(state: EntranceState): EntranceState {
  if (state.phase === "done") return state;
  return {
    ...state,
    phase: "done",
    turnedTo: state.turnedTo && [FRONT_COVER],
  };
}

/** Next keeps the page but not the magazine, which loads again on return. */
function leave(state: EntranceState): EntranceState {
  if (state.phase !== "done" && state.phase !== "riffling") return INITIAL_ENTRANCE;
  const closed = close(state);
  return {
    ...closed,
    isReady: false,
    settledPages: [],
    // Already shut counts as not turned, or it would slide into place on return.
    turnedTo: closed.turnedTo?.includes(FRONT_COVER) ? undefined : closed.turnedTo,
  };
}
