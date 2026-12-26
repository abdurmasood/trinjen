import { drawGlobe } from "./globe-draw";

/**
 * Draws the globe onto `canvas`, in a worker where the browser can. Finished
 * pictures come back rather than the canvas going over for good, because Next
 * makes the globe again on the same canvas when a kept page is returned to.
 */
export function createGlobePainter(canvas) {
  let worker = startWorker(), isDrawing = false, waiting = null, latest = null;

  function startWorker() {
    if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return null;
    const started = new Worker(new URL("./globe-worker.js", import.meta.url), { type: "module" });
    started.onmessage = ({ data }) => {
      canvas.getContext("bitmaprenderer")?.transferFromImageBitmap(data);
      isDrawing = false;
      if (waiting) { const next = waiting; waiting = null; send(next); }
    };
    started.onerror = () => { started.terminate(); worker = null; if (latest) drawHere(latest); };
    return started;
  }
  function send(state) { isDrawing = true; worker.postMessage(state); }
  function drawHere(s) {
    const g = canvas.getContext("2d");
    if (!g) return;
    const width = Math.round(s.w * s.d), height = Math.round(s.h * s.d);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    drawGlobe(g, s);
  }

  return {
    draw(state) {
      latest = state;
      if (!worker) drawHere(state);
      // Only the newest is kept, so a slow device skips frames instead of lagging behind.
      else if (isDrawing) waiting = state;
      else send(state);
    },
    destroy() { worker?.terminate(); },
  };
}
