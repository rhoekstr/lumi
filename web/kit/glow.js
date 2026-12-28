// A soft round patch, for glows, steam and cloud
import { oval } from '../engine/sheet.js';

// A soft round patch on one layer of a sheet. It fades from the middle out through the strengths given
export function blot(layer, x, y, r, rgb, ...strengths) {
  const g = layer.createRadialGradient(x, y, 0, x, y, r);
  strengths.forEach((a, i) => g.addColorStop(i / (strengths.length - 1), `rgba(${rgb},${a})`));
  layer.fillStyle = g;
  layer.fill(oval(x, y, r));
}
