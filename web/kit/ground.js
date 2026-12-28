// The lie of the snow: soft bumps, trodden paths, and drifts against whatever stands in it.
import { clamp, ease, mix, scaleAt } from '../engine/stage.js';

const DICE = new Float64Array(65536).fill(-1); // each corner's number, worked out once: the ground asks for them a million times
// Smooth random bumps, from -0.5 to 0.5
const bumps = (x, y) => {
  const h = (a, b) => {
      const k = ((b & 255) << 8) | (a & 255);
      if (DICE[k] < 0) {
        const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
        DICE[k] = q - Math.floor(q);
      }
      return DICE[k];
    },
    i = Math.floor(x),
    j = Math.floor(y);
  let f = x - i,
    g = y - j;
  f = f * f * (3 - 2 * f);
  g = g * g * (3 - 2 * g);
  return mix(mix(h(i, j), h(i + 1, j), f), mix(h(i, j + 1), h(i + 1, j + 1), f), g) - 0.5;
};
// How far a spot is from the nearest of some trodden paths, each a list of corners
const toPath = (paths, x, z) => {
  let m = 1e9;
  for (const p of paths)
    for (let i = 1; i < p.length; i++) {
      const [a, b] = p[i - 1],
        [c, d] = p[i],
        u = c - a,
        v = d - b,
        t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v), 0, 1);
      m = Math.min(m, (x - a - u * t) ** 2 + ((z - b - v * t) * 0.8) ** 2);
    }
  return Math.sqrt(m) / scaleAt(z);
};
// Open snow, higher and rougher closer to us, with paths pressed into it
export function open(paths, x, z) {
  const s = scaleAt(z),
    f = ease((z + 700) / 900);
  let h =
    bumps(x / 330, z / 420) * (14 + 34 * f) +
    bumps(x / 120 + 9, z / 170) * (6 + 12 * f) +
    bumps(x / 44, z / 60 + 4) * 3 * s;
  h *= mix(0.55, 1, ease((z + 240) / 80)); // lower far off, and never all at once, which would show as a line
  const d = toPath(paths, x, z) + bumps(x / 40, z / 40) * 9;
  return (
    h + (d < 13 ? -6.5 * s : d < 46 ? mix(-6.5, 3.5, ease((d - 13) / 33)) * s : 3.5 * s * Math.exp(-(d - 46) / 30))
  );
}
// Snow blown against the houses, but not in front of their doors
export function drifts(houses, x, z) {
  let h = 0;
  for (const c of houses) {
    const [x0, x1] = c.ends,
      X = x < x0 ? x0 - x : x > x1 ? x - x1 : 0,
      Z = z > c.z ? z - c.z : z < c.z - 90 ? c.z - 90 - z : 0,
      q = Math.hypot(X, Z),
      k = Math.abs(x - c.wx(c.door + 23)) < 42 * c.k && z > c.z - 20 ? 0.1 : 1;
    h += 19 * c.k * Math.exp(-q / 24) * k;
  }
  return h;
}
// Snow gathered around the feet of whatever stands in the open.
// Each is [thing, how far to the side its foot is, how much snow gathers]
export function mounds(feet, x, z) {
  let h = 0;
  for (const [t, side, much = 1] of feet) {
    const X = (x - t.x) / t.k - side,
      Z = (z - t.z) / t.k;
    if (X * X < 4000 && Z * Z < 8000) h += 19 * much * t.k * Math.exp(-(X * X) / 700 - (Z * Z) / 1300);
  }
  return h;
}
// Level snow around the candle box, wherever it ends up
export const level = (box, x, z, h) => mix(h, 17, Math.exp(-(((x - box.x) / 80) ** 4) - ((z - box.z) / 45) ** 2));
