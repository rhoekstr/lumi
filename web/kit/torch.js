// A torch with a real flame
import { path } from '../engine/sheet.js';
import { blot } from './glow.js';

// A torch, held out to the side: a stick with a small flame
export function torch(s, x, y, t, seed) {
  const f = Math.sin(t * 11 + seed) * 2 + Math.sin(t * 23 + seed * 2) * 1.2;
  s.line(path(`M${x} ${y}L${x + 5} ${y - 40}`), 3.4, '#8a6a48', 14, 0, 0.2);
  blot(s.a, x + 6, y - 52, 24, '255,160,70', 0.34, 0);
  s.fill(path(`M${x} ${y - 40}Q${x - 3} ${y - 50} ${x + 5 - f} ${y - 66 - f}Q${x + 14} ${y - 50} ${x + 10} ${y - 40}Z`), '#ff9a3c', 15, 0, 0, '#ff8a2c'); // prettier-ignore
  s.fill(path(`M${x + 3} ${y - 40}Q${x + 1} ${y - 47} ${x + 5 - f * 0.6} ${y - 55 - f}Q${x + 10} ${y - 47} ${x + 8} ${y - 40}Z`), '#ffe7ae', 16, 0, 0, '#ffe2a0'); // prettier-ignore
}
