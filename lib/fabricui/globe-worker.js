import { drawGlobe } from "./globe-draw";

const canvas = new OffscreenCanvas(1, 1);
const g = canvas.getContext("2d");

self.onmessage = ({ data: s }) => {
  const width = Math.round(s.w * s.d), height = Math.round(s.h * s.d);
  if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
  drawGlobe(g, s);
  const picture = canvas.transferToImageBitmap();
  self.postMessage(picture, [picture]);
};
