// A soft round patch, for glows, steam and cloud
import { oval } from '../engine/sheet.js';
import { rnd } from '../engine/stage.js';
import { world } from '../engine/world.js';

// Embers that fly up from a fire at (x, z), `y` above the snow. `k` is how large things are there
export function embers(x, y, z, k) {
  for (let i = 0; i < 5; i++)
    world.bits.push({ x, y, z, vx: rnd(-22, 34) * k, vy: rnd(50, 110) * k, vz: 0, s: rnd(4, 7) * k, l: rnd(0.7, 1.5), t: 0, up: 1, hot: 1 });
}

// The same `add` for lights, but each reaches farther and burns stronger by these shares
export const brighter = (add, farther, stronger) => (x, y, z, r, c, ...rest) =>
  add(x, y, z, r * (1 + farther), c.map(n => n * (1 + stronger)), ...rest); // prettier-ignore

// A soft round patch on one layer of a sheet. It fades from the middle out through the strengths given
export function blot(layer, x, y, r, rgb, ...strengths) {
  const g = layer.createRadialGradient(x, y, 0, x, y, r);
  strengths.forEach((a, i) => g.addColorStop(i / (strengths.length - 1), `rgba(${rgb},${a})`));
  layer.fillStyle = g;
  layer.fill(oval(x, y, r));
}
