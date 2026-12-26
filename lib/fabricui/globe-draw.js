// The globe's picture, apart from its controls, so a worker can draw it: going
// through this many dots takes most of a frame, and would hold up scrolling.
import { WORLD } from "./globe-countries";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
export const WAVE = 1.9;  // the landing ripple's life, s

const LIGHT = (() => { const l = [-0.42, 0.5, 0.76], m = Math.hypot(...l); return l.map(v => v / m); })();

// an 8×8 ordered-dither matrix (as the Moon's), laid over the sphere by latitude and longitude
const BAYER = (() => {
  const b = [0, 2, 3, 1], out = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let v = 0;
    for (let s = 1; s <= 4; s <<= 1) v = v * 4 + b[(((y / s) & 1) << 1) | ((x / s) & 1)];
    out[y * 8 + x] = (v + 0.5) / 64;
  }
  return out;
})();

/** The world grid: 720 × 360 cells (½° each), each 0 (sea), 255 (other land) or a country's place in COUNTRIES + 1. */
const GW = 720, GH = 360;
let world = null;
function grid() {
  if (world) return world;
  const bin = atob(WORLD), out = new Uint8Array(GW * GH);
  for (let i = 0, n = 0; i < bin.length; i += 2) { const v = bin.charCodeAt(i), len = bin.charCodeAt(i + 1); out.fill(v, n, n + len); n += len; }
  return (world = out);
}

/** n dots spread evenly over the sphere (a golden-angle spiral), each with what's under it and a dither threshold. */
function sphere(n) {
  const w = grid(), cols = Math.round(Math.sqrt(n) * 2), rows = Math.round(Math.sqrt(n));
  const X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n), T = new Float32Array(n), L = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    const lat = Math.asin(y), lng = Math.atan2(Math.sin(a), Math.cos(a));
    // Earth frame: x east at 0°, y north, z out of the map at 0°, 0°
    X[i] = r * Math.sin(lng); Y[i] = y; Z[i] = r * Math.cos(lng);
    const row = clamp(Math.floor((90 - lat / RAD) * 2), 0, GH - 1), col = clamp(Math.floor((lng / RAD + 180) * 2), 0, GW - 1);
    L[i] = w[row * GW + col];
    const u = Math.floor((lng / TAU + 0.5) * cols), v = Math.floor((lat / Math.PI + 0.5) * rows);
    T[i] = 0.03 + 0.94 * BAYER[(v & 7) * 8 + (u & 7)];
  }
  return { n, X, Y, Z, T, L };
}

let kept = null;
/** The dots, and how many each country gets: a small one's are drawn bigger, and one too small for any gets a dot of its own. */
function dotsFor(n) {
  if (kept?.dots.n === n) return kept;
  const dots = sphere(n), sizes = new Uint16Array(256);
  for (const c of dots.L) sizes[c]++;
  return (kept = { dots, sizes });
}

function creasesOf(t) {
    if (t < 0) return [];
    const ring = (t0, depth) => {
      const u = clamp((t - t0) / (WAVE - t0), 0, 1);
      if (u <= 0 || u >= 1) return null;
      return [1.9 * (1 - Math.pow(1 - u, 1.7)), depth * Math.pow(1 - u, 1.4) * Math.min(1, u * 8), 0.09 + 0.12 * u];
    };
    return [ring(0, 1), ring(0.28, 0.55)].filter(Boolean);
  }

/** Draws one frame. `s` is everything about it; the dots are kept here between frames. */
export function drawGlobe(g, s) {
    const { d, G, gx, gy, w, h } = s;
    const { dots, sizes } = dotsFor(s.n);
    // the chosen country, once it's resting: straight in front, tipped up by the dome's tip
    const cy = Math.sin(s.tip), cz = Math.cos(s.tip), py0 = s.py;
    const { ink, accent, light } = s.colours;
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, s.w, s.h);

    const yaw = s.yaw + s.spin, cY = Math.cos(yaw), sY = Math.sin(yaw), cP = Math.cos(s.pitch), sP = Math.sin(s.pitch);
    const sel = s.cell, hl = s.hl;
    const few = sel > 0 ? sizes[sel] : 0, grow = 1 + hl * (few < 60 ? 0.85 : few < 400 ? 0.55 : 0.4);
    const creases = creasesOf(s.wave);
    const land = new Path2D(), landOff = new Path2D(), sea = new Path2D(), crest = new Path2D(), mine = new Path2D(), mineOff = new Path2D(), r = s.dot;
    const { X, Y, Z, T, L } = dots, [lx, ly, lz] = LIGHT;
    for (let i = 0; i < dots.n; i++) {
      const x1 = X[i] * cY + Z[i] * sY, z1 = Z[i] * cY - X[i] * sY;   // turned about the poles…
      let y2 = Y[i] * cP - z1 * sP, x2 = x1;
      const z2 = Y[i] * sP + z1 * cP;                                   // …then tipped, so the country faces you
      if (z2 < 0.03) continue;                                          // the far side is hidden: a solid ball
      if (y2 * G < gy - h - 4 || x2 * G < -gx - 4 || x2 * G > w - gx + 4) continue;   // outside the box (the dome's)
      // lit from the upper left, thinning toward the rim
      const rim = 0.5 + 0.5 * Math.pow(z2, 0.7);
      let v = (0.16 + 0.95 * Math.max(0, x2 * lx + y2 * ly + z2 * lz)) * rim, crestLit = 0, k = 1;
      if (creases.length) {
        // ---- the landing ripple, as the Ripple orb's cloth: each ring a crease running out from the country (at
        // the centre), lifting a ridge, drawing the dots near it in (bunching) and tilting the surface either side
        const a = Math.acos(Math.min(1, y2 * cy + z2 * cz)), ox = x2, oy = y2 - cy, rl = Math.hypot(ox, oy) || 1, rx = ox / rl, ry = oy / rl;
        const around = Math.atan2(oy, ox);
        let lift = 0, slope = 0, pull = 0;
        for (const [c0, depth, width] of creases) {
          const dd = (a - c0 - 0.03 * Math.sin(around * 5 + c0 * 4)) / width;   // a little uneven, like cloth
          if (dd > 3 || dd < -3) continue;
          const bump = Math.exp(-dd * dd);
          lift += depth * 0.05 * bump;
          slope += depth * -2 * dd * bump * 0.9;
          pull += depth * -dd * bump * width * 0.35;
        }
        if (lift > 1e-4 || Math.abs(slope) > 1e-3) {
          x2 += rx * pull; y2 += ry * pull;
          k = 1 + lift;
          let nx = x2 - rx * slope * 1.3, ny = y2 - ry * slope * 1.3, nz = z2;
          const nl = Math.hypot(nx, ny, nz) || 1;
          const tilted = (0.16 + 0.95 * Math.max(0, (nx * lx + ny * ly + nz * lz) / nl)) * rim + lift * 1.2;
          crestLit = Math.max(0, tilted - v);   // how much brighter the ridge makes it
          v = tilted;
        }
      }
      const px = gx + x2 * G * k, py = gy - y2 * G * k;
      const th = T[i], c = L[i];
      if (!c) {
        // the sea: a faint stipple, just enough to show the ball; where a ridge catches the light, it shines
        if (crestLit * 2.2 > th) { crest.moveTo(px + r, py); crest.arc(px, py, r, 0, TAU); }
        else if (v * 0.5 > th) { sea.moveTo(px + r, py); sea.arc(px, py, r, 0, TAU); }
        continue;
      }
      if (c === sel && hl > 0.01) {
        // the chosen country: nearly every dot on, and a size up, so even a small one shows
        const to = v * 1.2 + (light ? 0.55 : 0.3) > th ? mine : mineOff, rm = r * grow;
        to.moveTo(px + rm, py); to.arc(px, py, rm, 0, TAU);
        continue;
      }
      const to = v > th ? land : landOff;
      to.moveTo(px + r, py); to.arc(px, py, r, 0, TAU);
    }
    const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
    const mix = ink.map((v, i) => Math.round(v + (accent[i] - v) * hl));
    g.fillStyle = rgba(ink, light ? 0.16 : 0.12); g.fill(sea);
    g.fillStyle = rgba(ink, light ? 0.55 : 0.6); g.fill(crest);
    g.fillStyle = rgba(ink, light ? 0.2 : 0.16); g.fill(landOff);
    g.fillStyle = rgba(ink, 0.9); g.fill(land);
    g.fillStyle = rgba(mix, (light ? 0.3 : 0.28) + (light ? 0.25 : 0.1) * hl); g.fill(mineOff);
    g.fillStyle = rgba(mix, 1); g.fill(mine);
    // a country too small for even a few dots of its own: one dot, where it is (under the marker, once it's resting)
    if (few < 4 && hl > 0.01) {
      g.fillStyle = rgba(accent, hl);
      g.beginPath(); g.arc(gx, py0, 2.6 * hl, 0, TAU); g.fill();
    }
  }
